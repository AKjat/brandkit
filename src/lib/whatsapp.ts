/** Digits only, as wa.me expects: "+91 98765-43210" → "919876543210". */
export function normalisePhone(raw: string): string {
  return raw.replace(/\D/g, '');
}

/** A click-to-chat link. Without a message it just opens the chat. */
export function waLink(phone: string, message?: string): string {
  const base = `https://wa.me/${normalisePhone(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function itemMessage(itemName: string): string {
  return `Hi, I'm interested in ${itemName}`;
}
