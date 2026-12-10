/**
 * Formats a numeric amount into a shorter string representation with 'k' for thousands.
 * 
 * Examples:
 * - 900 -> 900
 * - 1000 -> 1k
 * - 1100 -> 1.1k
 * - 115000 -> 115k
 * 
 * @param {number|string} amount - The amount to format
 * @returns {string} The formatted amount
 */
export const formatAmount = (amount) => {
    const num = parseFloat(amount);

    if (isNaN(num)) return '0';

    if (num >= 1000) {
        const valueInK = num / 1000;
        // Check if it has a decimal part. If it's something like 1.1, keep one decimal.
        // If it's an integer like 1, don't show .0
        const formatted = Number.isInteger(valueInK) ? valueInK.toString() : valueInK.toFixed(1).replace(/\.0$/, '');
        return `${formatted}k`;
    }

    return num.toString();
};
