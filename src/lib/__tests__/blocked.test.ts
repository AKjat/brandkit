import { containsBlockedWord } from '../blocked';
import { isBot } from '../bots';

describe('blocked words', () => {
  it('flags blocked words, also when disguised', () => {
    expect(containsBlockedWord('Best CASINO in town')).toBe(true);
    expect(containsBlockedWord('c@s1no deals')).toBe(true);
    expect(containsBlockedWord('free   money!!')).toBe(true);
  });

  it('allows ordinary text', () => {
    expect(containsBlockedWord('Fresh sourdough and masala chai')).toBe(false);
    expect(containsBlockedWord('Kettle & Crumb')).toBe(false);
  });
});

describe('bot filter', () => {
  it('filters crawlers, unfurlers and scripts', () => {
    expect(isBot('Mozilla/5.0 (compatible; Googlebot/2.1)')).toBe(true);
    expect(isBot('WhatsApp/2.23')).toBe(true);
    expect(isBot('curl/8.0')).toBe(true);
    expect(isBot('Mozilla/5.0 HeadlessChrome/120')).toBe(true);
    expect(isBot(null)).toBe(true);
  });

  it('counts normal browsers', () => {
    expect(
      isBot('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 Safari/604.1'),
    ).toBe(false);
  });
});

describe('blocked words edge cases', () => {
  it('catches spaced-out letters', () => {
    expect(containsBlockedWord('c a s i n o night')).toBe(true);
  });

  it('does not match across word boundaries or inside words', () => {
    expect(containsBlockedWord('A cup or nothing')).toBe(false);
    expect(containsBlockedWord('Shiitake and scunthorpe')).toBe(false);
  });
});
