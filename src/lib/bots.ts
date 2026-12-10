const BOT_RE =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|embedly|lighthouse|headless|curl|wget|python-requests|httpclient|axios|node-fetch|go-http|java\//i;

/** True for crawlers, link unfurlers and scripted clients, which should not count as visits. */
export function isBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return BOT_RE.test(userAgent);
}
