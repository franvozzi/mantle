/**
 * Platform Selectors - Resilient DOM detection for AI chat platforms
 * Uses multi-layer fallback strategy for selector resilience
 */

export interface PlatformConfig {
    name: string;
    domains: string[];
    selectors: {
        input: string[];
        submit: string[];
        response: string[];
    };
}

/**
 * Platform configurations with multiple fallback selectors
 * Order matters: most specific/reliable selectors first
 */
export const PLATFORMS: Record<string, PlatformConfig> = {
    chatgpt: {
        name: 'ChatGPT',
        domains: ['chatgpt.com', 'chat.openai.com'],
        selectors: {
            input: [
                'div#prompt-textarea',
                'textarea[data-id="root"]',
                'div[contenteditable="true"][data-placeholder]',
                'div[contenteditable="true"]',
                'div[role="textbox"]',
            ],
            submit: [
                'button[data-testid="send-button"]',
                'button[aria-label*="Send"]',
                'button[aria-label*="send"]',
                'form button[type="submit"]',
                'button.absolute.bottom-1',
            ],
            response: [
                'div.markdown.prose',
                'div[data-message-author-role="assistant"]',
                '.agent-turn .prose',
                'div.text-base',
            ],
        },
    },

    claude: {
        name: 'Claude',
        domains: ['claude.ai'],
        selectors: {
            input: [
                'div.ProseMirror[contenteditable="true"]',
                'div[contenteditable="true"]',
                'div[role="textbox"]',
                '[data-placeholder]',
                'fieldset textarea',
                'div.editor-content'
            ],
            submit: [
                'button[aria-label="Send Message"]',
                'button[aria-label="Send"]',
                'button[aria-label*="Send"]',
                'button[aria-label*="send"]',
                'button[type="submit"]',
                'button:has(svg)',
                '[data-testid="send-button"]'
            ],
            response: [
                'div.font-claude-message',
                '[data-testid="response-message"]',
                '.prose',
                'div[data-is-streaming]',
                'div.grid-cols-1' // Common wrapper for messages
            ],
        },
    },

    gemini: {
        name: 'Gemini',
        domains: ['gemini.google.com'],
        selectors: {
            input: [
                'rich-textarea div[contenteditable="true"]',
                'div[contenteditable="true"]',
                'rich-textarea',
                'div[role="textbox"]',
            ],
            submit: [
                'button[aria-label*="Send"]',
                'button[aria-label*="send"]',
                'button.send-button',
                'mat-icon-button[aria-label*="Send"]',
                'button[type="submit"]',
            ],
            response: [
                'message-content',
                '.model-response-text',
                '.response-content',
                'model-response',
            ],
        },
    },
};

/**
 * Detect which AI platform we're on based on hostname
 */
export function detectPlatform(): PlatformConfig | null {
    const hostname = window.location.hostname;

    for (const platform of Object.values(PLATFORMS)) {
        if (platform.domains.some((d) => hostname.includes(d))) {
            return platform;
        }
    }

    return null;
}

/**
 * Get platform by key
 */
export function getPlatform(key: string): PlatformConfig | null {
    return PLATFORMS[key] ?? null;
}

/**
 * Find first matching element from a list of selectors
 */
export function findElement(selectors: string[]): Element | null {
    for (const selector of selectors) {
        try {
            const el = document.querySelector(selector);
            if (el && isVisible(el)) {
                return el;
            }
        } catch {
            // Invalid selector, skip
            continue;
        }
    }
    return null;
}

/**
 * Find all matching elements from a list of selectors
 */
export function findAllElements(selectors: string[]): Element[] {
    const results: Element[] = [];
    const seen = new Set<Element>();

    for (const selector of selectors) {
        try {
            const elements = document.querySelectorAll(selector);
            for (const el of elements) {
                if (!seen.has(el) && isVisible(el)) {
                    seen.add(el);
                    results.push(el);
                }
            }
        } catch {
            continue;
        }
    }

    return results;
}

/**
 * Heuristic fallback for finding chat input
 * Used when all configured selectors fail
 */
export function findInputHeuristically(): Element | null {
    const candidates = document.querySelectorAll(
        'div[contenteditable="true"], textarea:not([readonly])'
    );

    for (const el of candidates) {
        const rect = el.getBoundingClientRect();

        // Must be visible and reasonably sized
        const isVisibleSize = rect.width > 100 && rect.height > 20;
        if (!isVisibleSize) continue;

        // Prefer elements in the bottom half of the viewport (typical chat input location)
        const isNearBottom = rect.top > window.innerHeight * 0.4;

        // Check for placeholder text (strong indicator of input field)
        const hasPlaceholder =
            el.getAttribute('placeholder') ||
            el.getAttribute('data-placeholder') ||
            el.querySelector('[data-placeholder]');

        // Check if it's focused or focusable
        const isFocusable = el.getAttribute('tabindex') !== '-1';

        if (isNearBottom && (hasPlaceholder || isFocusable)) {
            return el;
        }
    }

    // Last resort: any visible contenteditable in bottom half
    for (const el of candidates) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 100 && rect.height > 20 && rect.top > window.innerHeight * 0.5) {
            return el;
        }
    }

    return null;
}

/**
 * Heuristic fallback for finding submit button
 */
export function findSubmitHeuristically(inputEl: Element): Element | null {
    // Look for button near the input element
    const parent = inputEl.closest('form') ?? inputEl.parentElement?.parentElement;
    if (!parent) return null;

    const buttons = parent.querySelectorAll('button');

    for (const btn of buttons) {
        const rect = btn.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) continue;

        // Check for send-related attributes
        const ariaLabel = btn.getAttribute('aria-label')?.toLowerCase() ?? '';
        const title = btn.getAttribute('title')?.toLowerCase() ?? '';

        if (ariaLabel.includes('send') || title.includes('send')) {
            return btn;
        }

        // Check for SVG icon (common in chat apps)
        if (btn.querySelector('svg')) {
            return btn;
        }
    }

    return null;
}

/**
 * Check if element is visible
 */
function isVisible(el: Element): boolean {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;

    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    if (parseFloat(style.opacity) === 0) return false;

    return true;
}

/**
 * Wait for an element to appear in DOM
 */
export function waitForElement(
    selectors: string[],
    timeoutMs: number = 10000
): Promise<Element | null> {
    return new Promise((resolve) => {
        // Check immediately
        const existing = findElement(selectors);
        if (existing) {
            resolve(existing);
            return;
        }

        // Set up observer
        const observer = new MutationObserver(() => {
            const el = findElement(selectors);
            if (el) {
                observer.disconnect();
                resolve(el);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
        });

        // Timeout
        setTimeout(() => {
            observer.disconnect();
            resolve(findElement(selectors) ?? findInputHeuristically());
        }, timeoutMs);
    });
}
