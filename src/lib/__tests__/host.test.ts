import { brandSlugFromHost } from '../host';

describe('brandSlugFromHost', () => {
  it('reads slugs from localhost subdomains', () => {
    expect(brandSlugFromHost('kettle-crumb.localhost:3000')).toBe('kettle-crumb');
    expect(brandSlugFromHost('Voltline.LOCALHOST')).toBe('voltline');
  });

  it('reads slugs from the configured root domain', () => {
    expect(brandSlugFromHost('fernwood.example.com', 'example.com')).toBe('fernwood');
    expect(brandSlugFromHost('fernwood.example.com.', '.example.com')).toBe('fernwood');
  });

  it('ignores the root, www, nested and unrelated hosts', () => {
    expect(brandSlugFromHost('localhost:3000')).toBeNull();
    expect(brandSlugFromHost('example.com', 'example.com')).toBeNull();
    expect(brandSlugFromHost('www.example.com', 'example.com')).toBeNull();
    expect(brandSlugFromHost('a.b.example.com', 'example.com')).toBeNull();
    expect(brandSlugFromHost('brandkit.vercel.app', 'example.com')).toBeNull();
    expect(brandSlugFromHost('fernwood.example.com')).toBeNull();
    expect(brandSlugFromHost(null)).toBeNull();
  });

  it('ignores invalid or reserved subdomains', () => {
    expect(brandSlugFromHost('admin.localhost')).toBeNull();
    expect(brandSlugFromHost('ab.localhost')).toBeNull();
    expect(brandSlugFromHost('bad_slug.localhost')).toBeNull();
  });
});
