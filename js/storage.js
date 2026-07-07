/**
 * storage.js
 * Handles CRUD operations and localStorage persistence.
 */

/** Module-level closure — STORAGE_KEY stays private to this file */
const STORAGE_KEY = 'ledger-v1';

/** Read saved transactions from localStorage */
export function loadTransactions() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    return savedData ? JSON.parse(savedData) : [];
  } catch (error) {
    console.error('Could not load transactions:', error);
    return [];
  }
}

/** Save the full transactions array */
export function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

/** Add a new transaction and return the updated array */
export function addTransaction(transactions, transaction) {
  const updatedTransactions = [...transactions, transaction];
  saveTransactions(updatedTransactions);
  return updatedTransactions;
}

/** Update an existing transaction by id */
export function updateTransaction(transactions, id, changes) {
  const updatedTransactions = transactions.map((item) =>
    item.id === id ? { ...item, ...changes } : item
  );

  saveTransactions(updatedTransactions);
  return updatedTransactions;
}

/** Remove a transaction by id */
export function deleteTransaction(transactions, id) {
  const updatedTransactions = transactions.filter((item) => item.id !== id);
  saveTransactions(updatedTransactions);
  return updatedTransactions;
}

/** Find one transaction by id */
export function findTransactionById(transactions, id) {
  return transactions.find((item) => item.id === id) ?? null;
}
