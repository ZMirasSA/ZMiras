export function buildWhatsAppLink(phone: string, message?: string): string {
  const clean = phone.replace(/[^0-9]/g, '');
  const base = `https://wa.me/${clean}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
