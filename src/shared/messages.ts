/**
 * Type-safe message bus for extension component communication
 */

import type { Message, MessageType } from './types';

/**
 * Create a typed message with automatic timestamp
 */
export function createMessage<T>(type: MessageType, payload: T): Message<T> {
    return {
        type,
        payload,
        timestamp: Date.now(),
    };
}

/**
 * Send message from content script to background service worker
 */
export function sendToBackground<T, R>(message: Message<T>): Promise<R> {
    return chrome.runtime.sendMessage(message);
}

/**
 * Send message from background to a specific tab's content script
 */
export function sendToTab<T>(tabId: number, message: Message<T>): Promise<void> {
    return chrome.tabs.sendMessage(tabId, message);
}

/**
 * Broadcast message to all tabs
 */
export async function broadcastToTabs<T>(message: Message<T>): Promise<void> {
    const tabs = await chrome.tabs.query({});
    await Promise.all(
        tabs
            .filter((tab) => tab.id !== undefined)
            .map((tab) => chrome.tabs.sendMessage(tab.id!, message).catch(() => { }))
    );
}
