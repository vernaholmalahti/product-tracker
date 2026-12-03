import { fetchPage } from "../data/fetchPage";
import { quoteAppearsInText } from "../domain/quoteMatching";

// Fetches the source page ourselves and checks the quote is really on it.
// true = found, false = page read but quote not there, null = couldn't check (PDF, error…).
// Only `true` lets an update be published automatically.
export async function verifyQuoteOnPage(url: string, quote: string): Promise<boolean | null> {
  try {
    const page = await fetchPage(url, { wholePage: true });
    return quoteAppearsInText(quote, page.text);
  } catch {
    return null;
  }
}
