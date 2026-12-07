/** ₹99 or ₹99.50 */
export const formatInr = (n: number) => `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;
