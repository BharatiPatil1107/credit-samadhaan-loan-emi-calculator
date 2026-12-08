const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric value in Indian Rupee (INR) currency format (e.g., ₹10,00,000).
 *
 * @param {number} amount - The numeric amount to format.
 * @returns {string} Formatted Indian currency string, or '₹0' if invalid.
 */
export function formatCurrency(amount) {
  if (!Number.isFinite(amount)) {
    return '₹0';
  }
  const normalized = Object.is(amount, -0) ? 0 : amount;
  return INR_FORMATTER.format(normalized);
}
