/**
 * L2: Dictionary-based detection for names, locations, and entities
 * Uses pre-compiled Sets for O(1) lookup performance
 */

// Common first names (top 500 US names - expandable)
export const FIRST_NAMES = new Set([
    // Male names
    'james', 'john', 'robert', 'michael', 'david', 'william', 'richard', 'joseph',
    'thomas', 'charles', 'christopher', 'daniel', 'matthew', 'anthony', 'mark',
    'donald', 'steven', 'paul', 'andrew', 'joshua', 'kenneth', 'kevin', 'brian',
    'george', 'timothy', 'ronald', 'edward', 'jason', 'jeffrey', 'ryan', 'jacob',
    'gary', 'nicholas', 'eric', 'jonathan', 'stephen', 'larry', 'justin', 'scott',
    'brandon', 'benjamin', 'samuel', 'raymond', 'gregory', 'frank', 'alexander',
    'patrick', 'jack', 'dennis', 'jerry', 'tyler', 'aaron', 'jose', 'adam', 'nathan',
    'henry', 'douglas', 'zachary', 'peter', 'kyle', 'noah', 'ethan', 'jeremy',
    'walter', 'christian', 'keith', 'roger', 'terry', 'austin', 'sean', 'gerald',
    'carl', 'dylan', 'harold', 'jordan', 'jesse', 'bryan', 'lawrence', 'arthur',
    'gabriel', 'bruce', 'logan', 'billy', 'albert', 'willie', 'alan', 'eugene',
    'elijah', 'mason', 'liam', 'aiden', 'lucas', 'oliver', 'sebastian',
    // Female names
    'mary', 'patricia', 'jennifer', 'linda', 'elizabeth', 'barbara', 'susan',
    'jessica', 'sarah', 'karen', 'lisa', 'nancy', 'betty', 'margaret', 'sandra',
    'ashley', 'kimberly', 'emily', 'donna', 'michelle', 'dorothy', 'carol',
    'amanda', 'melissa', 'deborah', 'stephanie', 'rebecca', 'sharon', 'laura',
    'cynthia', 'kathleen', 'amy', 'angela', 'shirley', 'anna', 'brenda', 'pamela',
    'emma', 'nicole', 'helen', 'samantha', 'katherine', 'christine', 'debra',
    'rachel', 'carolyn', 'janet', 'catherine', 'maria', 'heather', 'diane',
    'ruth', 'julie', 'olivia', 'joyce', 'virginia', 'victoria', 'kelly', 'lauren',
    'christina', 'joan', 'evelyn', 'judith', 'megan', 'andrea', 'cheryl', 'hannah',
    'jacqueline', 'martha', 'gloria', 'teresa', 'ann', 'sara', 'madison', 'frances',
    'kathryn', 'janice', 'jean', 'abigail', 'alice', 'judy', 'sophia', 'grace',
    'denise', 'amber', 'doris', 'marilyn', 'danielle', 'beverly', 'isabella',
    'theresa', 'diana', 'natalie', 'brittany', 'charlotte', 'marie', 'kayla', 'alexis',
]);

// Common last names (top 200 US surnames)
export const LAST_NAMES = new Set([
    'smith', 'johnson', 'williams', 'brown', 'jones', 'garcia', 'miller', 'davis',
    'rodriguez', 'martinez', 'hernandez', 'lopez', 'gonzalez', 'wilson', 'anderson',
    'thomas', 'taylor', 'moore', 'jackson', 'martin', 'lee', 'perez', 'thompson',
    'white', 'harris', 'sanchez', 'clark', 'ramirez', 'lewis', 'robinson', 'walker',
    'young', 'allen', 'king', 'wright', 'scott', 'torres', 'nguyen', 'hill', 'flores',
    'green', 'adams', 'nelson', 'baker', 'hall', 'rivera', 'campbell', 'mitchell',
    'carter', 'roberts', 'gomez', 'phillips', 'evans', 'turner', 'diaz', 'parker',
    'cruz', 'edwards', 'collins', 'reyes', 'stewart', 'morris', 'morales', 'murphy',
    'cook', 'rogers', 'gutierrez', 'ortiz', 'morgan', 'cooper', 'peterson', 'bailey',
    'reed', 'kelly', 'howard', 'ramos', 'kim', 'cox', 'ward', 'richardson', 'watson',
    'brooks', 'chavez', 'wood', 'james', 'bennett', 'gray', 'mendoza', 'ruiz', 'hughes',
    'price', 'alvarez', 'castillo', 'sanders', 'patel', 'myers', 'long', 'ross', 'foster',
    'jimenez', 'powell', 'jenkins', 'perry', 'russell', 'sullivan', 'bell', 'coleman',
    'butler', 'henderson', 'barnes', 'gonzales', 'fisher', 'vasquez', 'simmons', 'stokes',
]);

// Major cities (US and international)
export const CITIES = new Set([
    // US Cities
    'new york', 'los angeles', 'chicago', 'houston', 'phoenix', 'philadelphia',
    'san antonio', 'san diego', 'dallas', 'san jose', 'austin', 'jacksonville',
    'fort worth', 'columbus', 'charlotte', 'san francisco', 'indianapolis', 'seattle',
    'denver', 'washington', 'boston', 'el paso', 'detroit', 'nashville', 'portland',
    'memphis', 'oklahoma city', 'las vegas', 'louisville', 'baltimore', 'milwaukee',
    'albuquerque', 'tucson', 'fresno', 'sacramento', 'atlanta', 'miami', 'oakland',
    'minneapolis', 'tulsa', 'cleveland', 'pittsburgh', 'orlando', 'tampa',
    // International Cities
    'london', 'paris', 'tokyo', 'berlin', 'madrid', 'rome', 'amsterdam', 'barcelona',
    'vienna', 'prague', 'dubai', 'singapore', 'hong kong', 'sydney', 'melbourne',
    'toronto', 'vancouver', 'montreal', 'mexico city', 'buenos aires', 'sao paulo',
    'seoul', 'mumbai', 'delhi', 'shanghai', 'beijing', 'bangkok', 'cairo', 'lagos',
]);

// US States (full names and abbreviations)
export const US_STATES = new Set([
    'alabama', 'alaska', 'arizona', 'arkansas', 'california', 'colorado', 'connecticut',
    'delaware', 'florida', 'georgia', 'hawaii', 'idaho', 'illinois', 'indiana', 'iowa',
    'kansas', 'kentucky', 'louisiana', 'maine', 'maryland', 'massachusetts', 'michigan',
    'minnesota', 'mississippi', 'missouri', 'montana', 'nebraska', 'nevada', 'new hampshire',
    'new jersey', 'new mexico', 'new york', 'north carolina', 'north dakota', 'ohio',
    'oklahoma', 'oregon', 'pennsylvania', 'rhode island', 'south carolina', 'south dakota',
    'tennessee', 'texas', 'utah', 'vermont', 'virginia', 'washington', 'west virginia',
    'wisconsin', 'wyoming',
]);

/**
 * Check if word is a potential first or last name
 */
export function isPotentialName(word: string): boolean {
    if (word.length < 2) return false;
    const lower = word.toLowerCase();
    return FIRST_NAMES.has(lower) || LAST_NAMES.has(lower);
}

/**
 * Check if word is specifically a first name
 */
export function isFirstName(word: string): boolean {
    return FIRST_NAMES.has(word.toLowerCase());
}

/**
 * Check if word is specifically a last name
 */
export function isLastName(word: string): boolean {
    return LAST_NAMES.has(word.toLowerCase());
}

/**
 * Check if text contains a known city name
 * Returns the matched city or null
 */
export function findCity(text: string): string | null {
    const lower = text.toLowerCase();
    for (const city of CITIES) {
        if (lower.includes(city)) {
            return city;
        }
    }
    return null;
}

/**
 * Check if text contains a US state
 */
export function findState(text: string): string | null {
    const lower = text.toLowerCase();
    for (const state of US_STATES) {
        if (lower.includes(state)) {
            return state;
        }
    }
    return null;
}

/**
 * Street address pattern indicators
 */
export const ADDRESS_INDICATORS = [
    'street', 'st', 'avenue', 'ave', 'boulevard', 'blvd', 'drive', 'dr',
    'road', 'rd', 'lane', 'ln', 'way', 'court', 'ct', 'place', 'pl',
    'circle', 'cir', 'highway', 'hwy', 'apt', 'apartment', 'suite', 'ste',
    'floor', 'fl', 'unit', 'building', 'bldg',
];

/**
 * Check if text looks like an address
 */
export function looksLikeAddress(text: string): boolean {
    const lower = text.toLowerCase();
    // Must start with a number and contain address indicator
    const startsWithNumber = /^\d+/.test(text.trim());
    const hasIndicator = ADDRESS_INDICATORS.some((ind) => lower.includes(ind));
    return startsWithNumber && hasIndicator;
}
