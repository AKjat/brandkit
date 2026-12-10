import { cleanModelOutput, cleanModelText } from '../ai-writer';

describe('on-device AI output cleaning', () => {
  it('strips quotes, labels, markdown and HTML', () => {
    expect(cleanModelText('"Tagline: Fresh **bread** daily"', 80)).toBe('Fresh bread daily');
    expect(cleanModelText('<p>Hello</p>', 80)).toBe('pHello/p');
  });

  it('removes bracketed placeholders the model leaves behind', () => {
    expect(cleanModelText('Visit our menu at [address] and say hi [name].', 200)).toBe(
      'Visit our menu and say hi.',
    );
  });

  it('cuts long text at a sentence or word boundary', () => {
    const t = cleanModelText('One sentence here. Another sentence that goes on and on.', 30);
    expect(t).toBe('One sentence here.');
    expect(t.length).toBeLessThanOrEqual(30);
  });

  it('drops output containing blocked words', () => {
    const out = cleanModelOutput({
      tagline: 'Win at the casino',
      about: 'Nice place.',
      items: ['ok', 'free money'],
    });
    expect(out).toEqual({ tagline: '', about: 'Nice place.', items: ['ok', ''] });
  });
});
