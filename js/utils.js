/**
 * utils.js
 * Reusable helper functions used across the app.
 */

/** Shared category list for the form and filter dropdown */
export const CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Salary',
  'Freelance',
  'Other',
];

/** Format numbers as Pakistani Rupees */
const currencyFormatter = new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency: 'PKR',
  maximumFractionDigits: 0,
});

export function formatCurrency(amount) {
  return currencyFormatter.format(amount);
}

/** Keep dates in yyyy-mm-dd format for display */
export function formatDate(dateString) {
  return dateString.slice(0, 10);
}

/** Prevent XSS when inserting user text into HTML */
export function escapeHtml(text) {
  const element = document.createElement('div');
  element.textContent = text;
  return element.innerHTML;
}

/** Create a unique id for new transactions */
export function generateId() {
  return crypto.randomUUID();
}

/**
 * Calculate income, expense, and balance from all transactions.
 * Dashboard totals always use the full list, not filtered results.
 */
export function calculateTotals(transactions) {
  return transactions.reduce(
    (totals, transaction) => {
      if (transaction.type === 'income') {
        totals.income += transaction.amount;
      } else {
        totals.expense += transaction.amount;
      }

      totals.balance = totals.income - totals.expense;
      return totals;
    },
    { income: 0, expense: 0, balance: 0 }
  );
}

/**
 * Validate form data before saving.
 * Returns an object with field-specific error messages.
 */
export function validateTransaction({ description, amount, category, date }) {
  const errors = {};

  if (!description.trim()) {
    errors.description = 'Description is required.';
  }

  if (!amount || Number(amount) <= 0) {
    errors.amount = 'Enter a valid amount greater than 0.';
  }

  if (!category) {
    errors.category = 'Please select a category.';
  }

  if (!date) {
    errors.date = 'Please choose a date.';
  }

  return errors;
}

/** Return true when the errors object has no messages */
export function hasNoErrors(errors) {
  return Object.keys(errors).length === 0;
}
