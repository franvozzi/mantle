/**
 * Detection module barrel export
 */

export { Detector, detector } from './detector';
export type { DetectorConfig } from './detector';
export { PATTERNS, isValidCreditCard, isValidEmail, isValidPhone } from './patterns';
export {
    isPotentialName,
    isFirstName,
    isLastName,
    findCity,
    findState,
    looksLikeAddress,
    FIRST_NAMES,
    LAST_NAMES,
    CITIES,
    US_STATES,
} from './dictionaries';
