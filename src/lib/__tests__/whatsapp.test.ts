import { itemMessage, normalisePhone, waLink } from '../whatsapp';

describe('wa.me links', () => {
  it('keeps digits only', () => {
    expect(normalisePhone('+91 98765-43210')).toBe('919876543210');
    expect(normalisePhone('(044) 1234 5678')).toBe('04412345678');
  });

  it('builds a plain chat link', () => {
    expect(waLink('+91 98765 43210')).toBe('https://wa.me/919876543210');
  });

  it('pre-fills an encoded message for an item', () => {
    expect(waLink('+91 98765 43210', itemMessage('Flat white & croissant'))).toBe(
      "https://wa.me/919876543210?text=Hi%2C%20I'm%20interested%20in%20Flat%20white%20%26%20croissant",
    );
  });
});
