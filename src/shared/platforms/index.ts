/**
 * Platform module barrel export
 */

export {
    PLATFORMS,
    detectPlatform,
    getPlatform,
    findElement,
    findAllElements,
    findInputHeuristically,
    findSubmitHeuristically,
    waitForElement,
} from './selectors';

export type { PlatformConfig } from './selectors';
