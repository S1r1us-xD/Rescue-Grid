/**
 * Section 8: Parsing Service abstraction.
 *
 * Raw Pasted Text -> Parsing Service (interface) -> Mock Rule-Based Parser
 * (or a real NLP/LLM provider later) -> Structured Draft Report, always
 * presented to the volunteer as EDITABLE, never auto-submitted.
 *
 * No external API key is required to run RescueGrid. If
 * PARSING_SERVICE_API_KEY is set in the environment, swap the mock
 * implementation below for a real provider call -- the interface
 * (ParsedDraft) never needs to change, so callers are unaffected.
 */

export interface ParsedDraft {
  type: "rescue" | "medical" | "food" | "water" | "shelter" | "other";
  urgency: "low" | "medium" | "high" | "critical";
  locationText: string;
  peopleCount: number;
  description: string;
  sourcePlatform: "twitter" | "facebook" | "whatsapp" | "instagram" | "other";
}

const URGENCY_KEYWORDS: Array<[RegExp, ParsedDraft["urgency"]]> = [
  [/\b(critical|dying|urgent|sos|asap|drowning|life[- ]?threatening)\b/i, "critical"],
  [/\b(high|emergency|help now|water rising|stuck|trapped)\b/i, "high"],
  [/\b(medium|moderate|need help)\b/i, "medium"],
];

const TYPE_KEYWORDS: Array<[RegExp, ParsedDraft["type"]]> = [
  [/\b(boat|rescue|trapped|stranded|rooftop|stuck)\b/i, "rescue"],
  [/\b(medical|insulin|medicine|injury|injured|sick|hospital|doctor)\b/i, "medical"],
  [/\b(food|hungry|ration|meal)\b/i, "food"],
  [/\b(water|drink(ing)? water|thirsty)\b/i, "water"],
  [/\b(shelter|dry place|roof over|homeless|stay the night)\b/i, "shelter"],
];

const PLATFORM_KEYWORDS: Array<[RegExp, ParsedDraft["sourcePlatform"]]> = [
  [/twitter|x\.com|tweet/i, "twitter"],
  [/facebook|fb\.com/i, "facebook"],
  [/whatsapp|wa\.me/i, "whatsapp"],
  [/instagram|insta|ig\b/i, "instagram"],
];

function extractPeopleCount(text: string): number {
  // Look for patterns like "3 people", "family of 4", "2 elderly"
  const familyOf = text.match(/family of (\d+)/i);
  if (familyOf) return clamp(Number(familyOf[1]));

  const numPeople = text.match(/(\d+)\s*(people|persons|elderly|kids|children|adults)/i);
  if (numPeople) return clamp(Number(numPeople[1]));

  const leadingNum = text.match(/^\D*(\d+)\b/);
  if (leadingNum) return clamp(Number(leadingNum[1]));

  return 1;
}

function clamp(n: number): number {
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, 500);
}

function extractLocation(text: string): string {
  // Heuristic: text after "near", "at", or a comma-separated area name.
  const near = text.match(/\b(?:near|at|around)\s+([a-zA-Z0-9,.'\- ]{3,60})/i);
  if (near) return near[1].trim().replace(/[.,]$/, "");
  // Fallback: first 60 chars as a location hint the volunteer must confirm.
  return text.slice(0, 60).trim();
}

function firstMatch<T>(text: string, table: Array<[RegExp, T]>, fallback: T): T {
  for (const [re, value] of table) {
    if (re.test(text)) return value;
  }
  return fallback;
}

/**
 * Mock rule-based parser. Deliberately simple and transparent (regex +
 * keyword matching) so its behavior is predictable and explainable during
 * a viva -- no black-box model is required to demonstrate the pipeline.
 */
export function parseRelayText(rawText: string): ParsedDraft {
  const text = rawText.slice(0, 2000); // defense-in-depth, mirrors schema max

  return {
    type: firstMatch(text, TYPE_KEYWORDS, "other"),
    urgency: firstMatch(text, URGENCY_KEYWORDS, "medium"),
    locationText: extractLocation(text) || "Location unclear — please edit",
    peopleCount: extractPeopleCount(text),
    description: text.trim().slice(0, 500),
    sourcePlatform: firstMatch(text, PLATFORM_KEYWORDS, "other"),
  };
}
