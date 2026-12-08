/** Removes duplicated leading numbers, e.g. "1. 1) That..." -> "That...". */
export function stripLeadingNumber(s: string): string {
  let out = s.replace(/^\s*\d+\s*[.)]\s*/, '');
  out = out.replace(/^\s*\d+\s*[.)]\s*/, '');
  return out;
}

/** Splits "1. text" / "2) text" into [number, text] or null. */
export function splitLeadingNumber(s: string): [string, string] | null {
  const m = /^\s*(\d+)\s*[.)]\s*([\s\S]*)$/.exec(s);
  if (!m) return null;
  return [m[1], m[2]];
}

/** Human-readable element sentence without any leading numbering. */
export function elementText(s: string): string {
  return stripLeadingNumber(s).replace(/\s+/g, ' ').trim();
}

export function titleCase(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}


const PART_PREFIX = /^\s*\d+\s*[.)]\s*(ANSWER|LEGAL BASIS[^:]*|THE RULE|EXACT ELEMENTS[^:]*|APPLICATION[^:]*|SHORT CONCLUSION|MEMORY AID)\s*:\s*/i;

/**
 * The explanation strings are stored with an in-text "1. ANSWER: …" prefix so
 * that they are self-describing when exported. In the UI the part is already
 * labelled by its heading, so the prefix is removed to avoid duplication.
 */
export function stripPartPrefix(s: string): string {
  return s.replace(PART_PREFIX, '').trim();
}
