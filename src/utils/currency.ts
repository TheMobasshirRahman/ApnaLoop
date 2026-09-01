// ==============================================================================
// Currency & Formatting Utilities
// ==============================================================================

/**
 * Formats a number into Indian Rupee Currency format (e.g. ₹3,400 or Free / Barter)
 */
export function formatPrice(amount: number | null | undefined, isExchange = false): string {
  if (isExchange) {
    return 'Swap / Barter';
  }
  if (amount === 0) {
    return 'Free';
  }
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
