const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const INR_COMPACT_NUMBER_FORMATTER = new Intl.NumberFormat('en-IN', {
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

/**
 * Formats a numeric value using Indian numbering system commas without a currency symbol.
 *
 * @param {number} value - The number to format.
 * @returns {string} Formatted number string (e.g., 10,00,000).
 */
export function formatIndianNumber(value) {
  if (!Number.isFinite(value)) {
    return '0';
  }
  const normalized = Object.is(value, -0) ? 0 : value;
  return INR_COMPACT_NUMBER_FORMATTER.format(normalized);
}
