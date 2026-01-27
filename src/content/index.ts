/**
 * Content Script - DOM Interceptor for Mantle
 * Runs in the "Isolated World" of each AI platform tab
 * 
 * STRATEGY: 
 * 1. Capture at document level for immediate interception
 * 2. Use MutationObserver to detect new input elements
 * 3. Always block synchronously first, analyze async, then re-submit
 */

import {
    detectPlatform,
    findElement,
    findInputHeuristically,
    findSubmitHeuristically,
    type PlatformConfig,
} from '../shared/platforms';
import { createMessage, sendToBackground } from '../shared/messages';
import type { AnalysisResult } from '../shared/types';

class ContentInterceptor {
    private platform: PlatformConfig | null = null;
    private responseObserver: MutationObserver | null = null;
    private inputObserver: MutationObserver | null = null;
    private attachedElements = new WeakSet<Element>();

    // State management for blocking
    private isAnalyzing = false;
    private pendingSubmit = false;
    private lastScrubbedText = '';

    /**
     * Safe click helper - handles various element types
     */
    private safeClick(element: Element | null | undefined): void {
        if (!element) return;

        // Try native click if available
        if (typeof (element as HTMLElement).click === 'function') {
            (element as HTMLElement).click();
            return;
        }

        // Fallback: dispatch click event
        const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window,
        });
        element.dispatchEvent(clickEvent);
    }

    /**
     * Initialize the interceptor
     */
    async init(): Promise<void> {
        this.platform = detectPlatform();

        if (!this.platform) {
            console.log('[Mantle] Platform not supported on this page');
            return;
        }

        console.log(`[Mantle] Initialized for ${this.platform.name}`);

        // Attach document-level capture listener immediately
        this.attachDocumentLevelCapture();

        // Start watching for input elements
        this.watchForInputs();

        // Initial scan for existing inputs
        this.scanAndAttach();

        // Start observing for AI responses
        this.observeResponses();
    }

    /**
     * Attach document-level event capture - catches ALL events before they reach targets
     */
    private attachDocumentLevelCapture(): void {
        // Capture Enter key presses at document level
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' || e.shiftKey) return;

            const target = e.target as Element;
            if (!this.isInputElement(target)) return;

            this.handleSubmitEvent(e, target, 'enter');
        }, { capture: true });

        // Capture click events at document level for submit buttons
        document.addEventListener('click', (e) => {
            const target = e.target as Element;

            // Check if clicked element is a submit button
            if (!this.isSubmitButton(target)) return;

            // Find the associated input
            const input = this.findNearestInput(target);
            if (!input) return;

            this.handleSubmitEvent(e, input, 'click', target);
        }, { capture: true });
    }

    /**
     * Central handler for submit events
     */
    private handleSubmitEvent(
        e: Event,
        input: Element,
        type: 'enter' | 'click',
        submitButton?: Element
    ): void {
        // If pending submit with clean data, allow through
        if (this.pendingSubmit) {
            console.log('[Mantle] Allowing pending submit');
            this.pendingSubmit = false;
            return;
        }

        const text = this.getInputText(input);
        console.log('[Mantle] Submit event detected:', { type, hasText: !!text?.trim(), textLength: text?.length, textPreview: text?.substring(0, 50) });
        if (!text?.trim()) return;

        // If text matches our last scrubbed text, allow through
        if (text === this.lastScrubbedText && this.lastScrubbedText !== '') {
            console.log('[Mantle] Text already scrubbed, allowing');
            this.lastScrubbedText = '';
            return;
        }

        // BLOCK SYNCHRONOUSLY
        e.stopImmediatePropagation();
        e.preventDefault();

        console.log('[Mantle] Blocked submit, analyzing text...');

        if (this.isAnalyzing) {
            console.log('[Mantle] Already analyzing, please wait');
            return;
        }

        // Analyze and re-submit
        this.analyzeAndResubmit(text, input, type, submitButton);
    }

    /**
     * Check if element is an input we should protect
     */
    private isInputElement(el: Element): boolean {
        if (!this.platform) return false;

        // Check against platform selectors
        for (const selector of this.platform.selectors.input) {
            try {
                if (el.matches(selector)) return true;
            } catch { /* invalid selector */ }
        }

        // Heuristic checks
        if (el instanceof HTMLTextAreaElement) return true;
        if (el instanceof HTMLInputElement && el.type === 'text') return true;
        if (el.getAttribute('contenteditable') === 'true') return true;
        if (el.getAttribute('role') === 'textbox') return true;

        return false;
    }

    /**
     * Check if element is a submit button
     */
    private isSubmitButton(el: Element): boolean {
        if (!this.platform) return false;

        // Check parent chain for button
        let current: Element | null = el;
        while (current) {
            // Check against platform selectors
            for (const selector of this.platform.selectors.submit) {
                try {
                    if (current.matches(selector)) return true;
                } catch { /* invalid selector */ }
            }

            // Heuristic: button with send/submit indicators
            if (current instanceof HTMLButtonElement || current.getAttribute('role') === 'button') {
                const ariaLabel = current.getAttribute('aria-label')?.toLowerCase() ?? '';
                const testId = current.getAttribute('data-testid')?.toLowerCase() ?? '';
                if (ariaLabel.includes('send') || testId.includes('send') || testId.includes('submit')) {
                    return true;
                }
            }

            // Only check 2 levels up
            if (current.parentElement === current.parentElement?.parentElement) break;
            current = current.parentElement;
        }

        return false;
    }

    /**
     * Find the nearest input element to a submit button
     */
    private findNearestInput(submitButton: Element): Element | null {
        if (!this.platform) return null;

        // Try platform selectors
        const input = findElement(this.platform.selectors.input);
        if (input) return input;

        // Heuristic fallback
        return findInputHeuristically();
    }

    /**
     * Watch for dynamically added input elements
     */
    private watchForInputs(): void {
        this.inputObserver = new MutationObserver((mutations) => {
            let shouldScan = false;

            for (const mutation of mutations) {
                if (mutation.addedNodes.length > 0) {
                    shouldScan = true;
                    break;
                }
            }

            if (shouldScan) {
                this.scanAndAttach();
            }
        });

        this.inputObserver.observe(document.body, {
            childList: true,
            subtree: true,
        });
    }

    /**
     * Scan document and attach handlers to any inputs
     */
    private scanAndAttach(): void {
        if (!this.platform) return;

        // Try all input selectors
        for (const selector of this.platform.selectors.input) {
            try {
                const inputs = document.querySelectorAll(selector);
                inputs.forEach((input) => {
                    if (!this.attachedElements.has(input)) {
                        this.attachedElements.add(input);
                        console.log('[Mantle] Found and registered input');
                    }
                });
            } catch { /* invalid selector */ }
        }

        // Also check heuristically
        const heuristicInput = findInputHeuristically();
        if (heuristicInput && !this.attachedElements.has(heuristicInput)) {
            this.attachedElements.add(heuristicInput);
            console.log('[Mantle] Found input via heuristics');
        }
    }

    /**
     * Analyze text and re-submit with scrubbed version
     */
    private async analyzeAndResubmit(
        text: string,
        input: Element,
        type: 'enter' | 'click',
        submitButton?: Element
    ): Promise<void> {
        this.isAnalyzing = true;

        try {
            const response = await sendToBackground<string, AnalysisResult>(
                createMessage('ANALYZE_TEXT', text)
            );

            console.log('[Mantle] Analysis response:', { entitiesFound: response.entities.length, entities: response.entities.map(e => ({ type: e.type, value: e.value })) });

            if (response.entities.length > 0) {
                console.log(`[Mantle] Found ${response.entities.length} sensitive items`);

                // Update input with scrubbed text
                this.setInputText(input, response.scrubbedText);
                this.lastScrubbedText = response.scrubbedText;

                // Show notification
                this.showNotification(response.entities.length);

                // Small delay for framework reactivity
                await this.delay(100);
            } else {
                console.log('[Mantle] No sensitive data found');
                this.lastScrubbedText = text;
            }

            // Re-trigger submit
            this.pendingSubmit = true;

            if (type === 'click' && submitButton) {
                this.safeClick(submitButton);
            } else {
                // Simulate Enter key
                const enterEvent = new KeyboardEvent('keydown', {
                    key: 'Enter',
                    code: 'Enter',
                    keyCode: 13,
                    which: 13,
                    bubbles: true,
                    cancelable: true,
                });
                input.dispatchEvent(enterEvent);
            }
        } catch (error) {
            console.error('[Mantle] Analysis failed:', error);
            // Fail open - allow submission
            this.pendingSubmit = true;
            this.lastScrubbedText = text;

            if (type === 'click' && submitButton) {
                this.safeClick(submitButton);
            } else {
                const enterEvent = new KeyboardEvent('keydown', {
                    key: 'Enter',
                    code: 'Enter',
                    keyCode: 13,
                    which: 13,
                    bubbles: true,
                    cancelable: true,
                });
                input.dispatchEvent(enterEvent);
            }
        } finally {
            this.isAnalyzing = false;
        }
    }

    /**
     * Get text from input element
     */
    private getInputText(input: Element): string {
        if (input instanceof HTMLTextAreaElement) {
            return input.value;
        }
        if (input instanceof HTMLInputElement) {
            return input.value;
        }
        // ContentEditable
        return input.textContent ?? '';
    }

    /**
     * Set text in input element
     */
    private setInputText(input: Element, text: string): void {
        // Ensure element is focused for commands to work
        if (input instanceof HTMLElement) {
            input.focus();
        }

        if (input instanceof HTMLTextAreaElement) {
            input.value = text;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            return;
        }

        if (input instanceof HTMLInputElement) {
            input.value = text;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            return;
        }

        // ContentEditable - use multiple approaches for framework compatibility
        // Method 1: Selection-based approach
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(input);
        selection?.removeAllRanges();
        selection?.addRange(range);

        // Clear first
        document.execCommand('selectAll', false);
        document.execCommand('insertText', false, text);

        // Fallback
        if (input.textContent !== text) {
            input.textContent = text;
        }

        // Trigger events
        input.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'insertText',
            data: text
        }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    /**
     * Helper: delay promise
     */
    private delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    /**
     * Observe for AI responses and restore tokens
     */
    private observeResponses(): void {
        if (!this.platform) return;

        this.responseObserver = new MutationObserver(async (mutations) => {
            for (const mutation of mutations) {
                for (const node of mutation.addedNodes) {
                    if (node instanceof Element) {
                        await this.processResponseNode(node);
                    }
                }
            }
        });

        this.responseObserver.observe(document.body, {
            childList: true,
            subtree: true,
        });
    }

    /**
     * Process a response node and restore tokens
     */
    private async processResponseNode(node: Element): Promise<void> {
        if (!this.platform) return;

        const responseSelector = this.platform.selectors.response.join(', ');
        let responseEl: Element | null = null;

        try {
            responseEl = node.matches(responseSelector) ? node : node.querySelector(responseSelector);
        } catch {
            return;
        }

        if (!responseEl) return;

        const text = responseEl.textContent ?? '';

        // Check if text contains tokens
        if (!text.includes('[') || !text.includes('_')) return;

        try {
            const restored = await sendToBackground<string, string>(
                createMessage('RESTORE_TOKENS', text)
            );

            if (restored !== text) {
                responseEl.textContent = restored;
                console.log('[Mantle] Restored tokens in response');
            }
        } catch (error) {
            console.error('[Mantle] Token restoration failed:', error);
        }
    }

    /**
     * Show notification
     */
    private showNotification(count: number): void {
        const existing = document.querySelector('.mantle-notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = 'mantle-notification';
        notification.textContent = `🛡️ Protected ${count} sensitive item${count > 1 ? 's' : ''}`;

        Object.assign(notification.style, {
            position: 'fixed',
            bottom: '80px',
            right: '20px',
            padding: '16px 24px', // More padding
            background: '#FFFFFF', // White background
            color: '#000000', // Black text
            borderRadius: '0', // Sharp corners
            fontSize: '12px',
            fontWeight: '700', // Bold
            textTransform: 'uppercase', // Uppercase
            letterSpacing: '1px',
            zIndex: '999999',
            boxShadow: '4px 4px 0px 0px #000000', // Hard shadow
            border: '3px solid #000000', // Thick border
            animation: 'slideIn 0.3s cubic-bezier(0, 0, 0.2, 1)', // Sharper animation
            fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif", // Try to match font if loaded, fallback to system
        });

        if (!document.querySelector('#mantle-styles')) {
            const style = document.createElement('style');
            style.id = 'mantle-styles';
            style.textContent = `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in forwards';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    /**
     * Cleanup observers
     */
    destroy(): void {
        this.responseObserver?.disconnect();
        this.inputObserver?.disconnect();
        this.responseObserver = null;
        this.inputObserver = null;
    }
}

// Initialize immediately
const interceptor = new ContentInterceptor();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => interceptor.init());
} else {
    interceptor.init();
}

window.addEventListener('unload', () => interceptor.destroy());
