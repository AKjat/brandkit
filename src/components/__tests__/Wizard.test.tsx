import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Wizard } from '../wizard/Wizard';
import { fromTemplate } from '@/lib/templates';

const createBrandAction = jest.fn();
const updateBrandAction = jest.fn();
jest.mock('@/app/actions', () => ({
  createBrandAction: (...args: unknown[]) => createBrandAction(...args),
  updateBrandAction: (...args: unknown[]) => updateBrandAction(...args),
}));

const aiWrite = jest.fn();
jest.mock('@/lib/ai-writer', () => ({
  aiWrite: (...args: unknown[]) => aiWrite(...args),
}));

let taken = new Set<string>();

beforeEach(() => {
  jest.useFakeTimers();
  taken = new Set(['kettle-crumb']);
  createBrandAction.mockReset();
  updateBrandAction.mockReset();
  aiWrite.mockReset();
  global.fetch = jest.fn(async (url: string) => {
    const slug = new URL(url, 'http://x').searchParams.get('slug') ?? '';
    const available = !taken.has(slug);
    return {
      json: async () => ({
        available,
        message: available ? 'Available' : 'That address is already taken.',
      }),
    };
  }) as unknown as typeof fetch;
});

afterEach(() => {
  jest.useRealTimers();
});

function setup(ui = <Wizard mode="create" />) {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(ui);
  return user;
}

async function settleSlugCheck() {
  await act(async () => {
    jest.advanceTimersByTime(400);
  });
}

describe('Wizard (create)', () => {
  it('starts on the template step and pre-fills from a template', async () => {
    const user = setup();
    expect(screen.getByRole('heading', { name: /Step 1 of 5: Template/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Salon/ }));

    expect(screen.getByRole('heading', { name: /Step 2 of 5: Basics/ })).toBeInTheDocument();
    expect(screen.getByLabelText('Business name')).toHaveValue('Studio Lumen');
    expect(screen.getByLabelText('Site address')).toHaveValue('studio-lumen');
    expect(screen.getByLabelText('Category')).toHaveValue('salon');
    await settleSlugCheck();
    expect(screen.getByTestId('slug-status')).toHaveTextContent('studio-lumen is available');

    // The preview uses the template content too.
    const site = await screen.findByTestId('site');
    expect(within(site).getByRole('heading', { name: 'Studio Lumen' })).toBeInTheDocument();
    expect(within(site).getByText('Haircut & styling')).toBeInTheDocument();
  });

  it('derives the slug from the name until the slug is edited', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Start blank/ }));
    await user.type(screen.getByLabelText('Business name'), 'Blue Door Café');
    expect(screen.getByLabelText('Site address')).toHaveValue('blue-door-cafe');
    await user.clear(screen.getByLabelText('Site address'));
    await user.type(screen.getByLabelText('Site address'), 'bluedoor');
    await user.type(screen.getByLabelText('Business name'), '!');
    expect(screen.getByLabelText('Site address')).toHaveValue('bluedoor');
  });

  it('shows validation errors and blocks Next', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Start blank/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/fix the highlighted fields/);
    expect(screen.getByLabelText('Business name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Name is required.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Basics/ })).toBeInTheDocument();
  });

  it('reports reserved and taken slugs live', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Start blank/ }));
    await user.type(screen.getByLabelText('Business name'), 'Admin');
    expect(screen.getByText('That address is reserved. Try another.')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Site address'));
    await user.type(screen.getByLabelText('Site address'), 'kettle-crumb');
    await settleSlugCheck();
    expect(screen.getByText('That address is already taken.')).toBeInTheDocument();
  });

  it('updates the preview as you type and toggles phone/desktop', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Café/ }));
    const site = await screen.findByTestId('site');
    await user.clear(screen.getByLabelText('Tagline'));
    await user.type(screen.getByLabelText('Tagline'), 'Hot bread at seven');
    expect(within(site).getByText('Hot bread at seven')).toBeInTheDocument();

    const frame = screen.getByTestId('preview-frame');
    expect(frame).toHaveAttribute('data-device', 'phone');
    expect(screen.getByRole('button', { name: 'Phone' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Desktop' }));
    expect(frame).toHaveAttribute('data-device', 'desktop');
    expect(screen.getByRole('button', { name: 'Desktop' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('auto-adjusts low-contrast palettes and explains why', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Café/ }));
    await settleSlugCheck();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: /Theme/ })).toBeInTheDocument();
    expect(screen.getByTestId('contrast-notes')).toHaveTextContent('All colour pairs pass');

    const picker = screen.getByLabelText(/Brand colour/);
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(picker, '#ffd54f');
      picker.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(screen.getByTestId('contrast-notes')).toHaveTextContent(
      /Brand colour #ffd54f only had 1\.\d:1 contrast .* darkened/,
    );
  });

  it('writes copy with the instant template writer', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Café/ }));
    await settleSlugCheck();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: /Content/ })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Describe your business/), 'tiny bakery by the lake');
    await user.click(screen.getByRole('button', { name: 'Write it for me' }));
    const first = (screen.getByLabelText('About') as HTMLTextAreaElement).value;
    expect(first).toContain('tiny bakery by the lake');
    await user.click(screen.getByRole('button', { name: 'Try another version' }));
    expect(screen.getByLabelText('About')).not.toHaveValue(first);
    expect(aiWrite).not.toHaveBeenCalled();
  });

  it('uses the on-device AI writer when opted in (model mocked)', async () => {
    let finish: (v: unknown) => void = () => {};
    aiWrite.mockImplementation(
      (_input, onProgress: (p: { loaded: number; total: number }) => void) => {
        onProgress({ loaded: 50, total: 100 });
        return new Promise((resolve) => {
          finish = resolve;
        });
      },
    );
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Café/ }));
    await settleSlugCheck();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await user.click(screen.getByLabelText(/Use on-device AI/));
    await user.click(screen.getByRole('button', { name: 'Write it for me' }));
    expect(screen.getByLabelText('Downloading model: 50%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Writing…' })).toBeDisabled();

    await act(async () => {
      finish({
        tagline: 'AI tagline',
        about: 'An AI written about text.',
        items: ['AI item one', '', '', ''],
      });
    });
    expect(screen.getByLabelText('About')).toHaveValue('An AI written about text.');
    expect(screen.getByLabelText('Description', { selector: '#item-0-desc' })).toHaveValue(
      'AI item one',
    );
    // Empty model output falls back to the template writer.
    expect(
      (screen.getByLabelText('Description', { selector: '#item-1-desc' }) as HTMLInputElement)
        .value,
    ).not.toBe('');
    expect(screen.getByText(/On-device AI: filled in/)).toBeInTheDocument();
  });

  it('publishes and shows the site, subdomain and secret edit links', async () => {
    createBrandAction.mockResolvedValue({ ok: true, slug: 'morning-pour', editToken: 'tok123' });
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Café/ }));
    await settleSlugCheck();
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Publish site' }));

    expect(createBrandAction).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'morning-pour', name: 'Morning Pour' }),
    );
    expect(await screen.findByRole('heading', { name: /Your site is live/ })).toBeInTheDocument();
    expect(screen.getByTestId('site-link')).toHaveAttribute('href', '/s/morning-pour');
    expect(screen.getByTestId('edit-link')).toHaveAttribute(
      'href',
      '/edit/morning-pour?token=tok123',
    );
    expect(screen.getByRole('link', { name: /morning-pour\.localhost/ })).toBeInTheDocument();
  });

  it('shows server errors such as the rate limit', async () => {
    createBrandAction.mockResolvedValue({
      ok: false,
      error: 'You can create 3 demo sites a day. Please try again tomorrow.',
    });
    const user = setup();
    await user.click(screen.getByRole('button', { name: /Café/ }));
    await settleSlugCheck();
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Publish site' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('3 demo sites a day');
  });
});

describe('Wizard (edit)', () => {
  it('starts pre-filled on Basics with a fixed address and saves', async () => {
    updateBrandAction.mockResolvedValue({ ok: true, slug: 'morning-pour' });
    const initial = { ...fromTemplate('cafe'), slug: 'morning-pour' };
    const user = setup(<Wizard mode="edit" initial={initial} token="secret" />);
    expect(screen.getByRole('heading', { name: /Step 1 of 4: Basics/ })).toBeInTheDocument();
    expect(screen.getByLabelText('Site address')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Business name')).toHaveValue('Morning Pour');

    await user.clear(screen.getByLabelText('Tagline'));
    await user.type(screen.getByLabelText('Tagline'), 'New tagline');
    await user.click(screen.getByRole('button', { name: 'Save now' }));
    expect(updateBrandAction).toHaveBeenCalledWith(
      'morning-pour',
      'secret',
      expect.objectContaining({ tagline: 'New tagline' }),
    );
    expect(await screen.findByText(/Saved\./)).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
