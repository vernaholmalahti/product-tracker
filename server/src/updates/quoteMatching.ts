// Does a quote really appear in a page's text? Pure rules – the fetching is in verifyQuote.ts.

// Makes text comparable: lower case, “curly” quotes and dashes made plain, punctuation
// and repeated whitespace removed. So a quote still matches when only formatting differs.
export function normaliseForMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[‐-―−]/g, "-")
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ") // keep letters and numbers in any language
    .replace(/\s+/g, " ")
    .trim();
}

export function quoteAppearsInText(quote: string, pageText: string): boolean {
  const needle = normaliseForMatch(quote);
  return needle.length > 0 && normaliseForMatch(pageText).includes(needle);
}
