/**
 * TrueMotion QC Horological Formatters
 * Formats prices, serials, and dates consistently according to platform standards.
 */

export function formatPrice(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function maskSerial(serial: string | undefined | null): string {
  if (!serial) return '••••••••';
  if (serial.length <= 4) return '••••' + serial;
  const start = serial.slice(0, 2);
  const end = serial.slice(-2);
  return `${start}••••${end}`;
}

export function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return 'N/A';
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return String(dateString);
  }
}
