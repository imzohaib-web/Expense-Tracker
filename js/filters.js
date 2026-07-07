/**
 * filters.js
 * Pure functions for searching, filtering, and sorting transactions.
 */

/** Sort comparators — each arrow function is a small closure stored in this object */
const SORT_OPTIONS = {
  newest: (a, b) => new Date(b.date) - new Date(a.date),
  oldest: (a, b) => new Date(a.date) - new Date(b.date),
  highest: (a, b) => b.amount - a.amount,
  lowest: (a, b) => a.amount - b.amount,
};

/**
 * Apply search, category, type, and sort options to a transaction list.
 * This does not change the original array.
 */
export function applyFilters(transactions, { search, category, type, sort }) {
  let results = [...transactions];

  if (search.trim()) {
    const query = search.trim().toLowerCase();

    results = results.filter((transaction) => {
      const description = transaction.description.toLowerCase();
      const categoryName = transaction.category.toLowerCase();
      return description.includes(query) || categoryName.includes(query);
    });
  }

  if (category !== 'all') {
    results = results.filter((transaction) => transaction.category === category);
  }

  if (type !== 'all') {
    results = results.filter((transaction) => transaction.type === type);
  }

  const sortFunction = SORT_OPTIONS[sort] ?? SORT_OPTIONS.newest;
  return results.sort(sortFunction);
}
