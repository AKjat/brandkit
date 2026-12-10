import { render, screen, within } from '@testing-library/react';
import { SiteRenderer } from '../site/SiteRenderer';
import { SHOWCASE } from '@/lib/showcase';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const brand = SHOWCASE[0]!; // Kettle & Crumb, closed on Mondays, 07:00–19:00 otherwise
const ist = (iso: string) => new Date(`${iso}+05:30`);

describe('SiteRenderer', () => {
  it('renders hero, about, catalogue and contact from data', () => {
    render(<SiteRenderer brand={brand} now={ist('2026-12-08T10:00:00')} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Kettle & Crumb' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    const items = within(screen.getByTestId('items')).getAllByRole('listitem');
    expect(items).toHaveLength(brand.items.length);
    expect(screen.getByText('₹220')).toBeInTheDocument();
    expect(screen.getByText('Ask for price')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ask about Cardamom bun' })).toHaveAttribute(
      'href',
      "https://wa.me/919000000001?text=Hi%2C%20I'm%20interested%20in%20Cardamom%20bun",
    );
    expect(screen.getByRole('link', { name: 'Message us on WhatsApp' })).toHaveAttribute(
      'data-track',
      'whatsapp',
    );
    expect(screen.getByRole('link', { name: 'Instagram @kettle.and.crumb' })).toHaveAttribute(
      'href',
      'https://instagram.com/kettle.and.crumb',
    );
    expect(screen.getByRole('note')).toHaveTextContent('fictional showcase brand');
  });

  it('shows Open now / Closed now in India time', () => {
    const { rerender } = render(<SiteRenderer brand={brand} now={ist('2026-12-08T10:00:00')} />);
    expect(screen.getByText('Open now')).toBeInTheDocument();
    rerender(<SiteRenderer brand={brand} now={ist('2026-12-07T10:00:00')} />); // Monday
    expect(screen.getByText('Closed now')).toBeInTheDocument();
  });

  it('applies the theme as CSS variables and the layout as data', () => {
    render(<SiteRenderer brand={brand} now={ist('2026-12-08T10:00:00')} />);
    const site = screen.getByTestId('site');
    expect(site).toHaveAttribute('data-layout', 'grid');
    expect(site.style.getPropertyValue('--bk-primary')).toBe('#8a4b2a');
    expect(site.style.getPropertyValue('--bk-on-primary')).toBe('#ffffff');
    expect(site.style.getPropertyValue('--bk-radius')).toBe('18px');
  });

  it('shows days left on demo sites', () => {
    render(
      <SiteRenderer
        brand={brand}
        now={ist('2026-12-08T10:00:00')}
        expiresAt={ist('2026-12-11T09:00:00').toISOString()}
      />,
    );
    expect(screen.getByRole('note')).toHaveTextContent('removed in 3 days');
  });

  it('uses h2 and a preview label in preview mode', () => {
    render(
      <SiteRenderer
        brand={{ ...brand, whatsapp: '' }}
        now={ist('2026-12-08T10:00:00')}
        expiresAt={ist('2026-12-11T09:00:00').toISOString()}
        preview
      />,
    );
    expect(screen.getByRole('note')).toHaveTextContent('preview');
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Kettle & Crumb' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /WhatsApp/ })).not.toBeInTheDocument();
  });
});
