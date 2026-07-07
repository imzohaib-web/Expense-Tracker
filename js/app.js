/**
 * app.js
 * Main entry point — connects storage, filters, UI, and event listeners.
 *
 * CLOSURE PATTERN
 * ---------------
 * createExpenseTracker() wraps private state (transactions, editingId, etc.)
 * in a function scope. The inner handlers below "close over" that state —
 * they can read and update it long after createExpenseTracker() finishes.
 * This keeps app data private while event listeners still access it.
 */

import { applyFilters } from './filters.js';
import {
  addTransaction,
  deleteTransaction,
  findTransactionById,
  loadTransactions,
  updateTransaction,
} from './storage.js';
import {
  fillFormForEdit,
  getElements,
  populateCategoryOptions,
  renderSummary,
  renderTransactions,
  resetForm,
  showFormErrors,
  updateFormMode,
  updateSubmitLabel,
  updateTypeButtons,
} from './ui.js';

import { generateId, hasNoErrors, validateTransaction } from './utils.js';

function createExpenseTracker() {
  // ── Private state (closed over by every handler below) ──
  let transactions = loadTransactions();
  let editingId = null;
  let selectedType = 'expense';

  const filters = {
    search: '',
    category: 'all',
    type: 'all',
    sort: 'newest',
  };

  const elements = getElements();

  // ── Closure: reads transactions + filters from outer scope ──
  function refreshUI() {
    const visibleTransactions = applyFilters(transactions, filters);

    renderSummary(elements, transactions);
    renderTransactions(elements, transactions, visibleTransactions);
  }

  // ── Closure: updates transactions, editingId, selectedType ──
  function handleFormSubmit(event) {
    event.preventDefault();

    const formData = {
      description: elements.descInput.value,
      amount: Number(elements.amountInput.value),
      category: elements.categoryInput.value,
      date: elements.dateInput.value,
      type: selectedType,
    };

    const errors = validateTransaction(formData);
    showFormErrors(elements.formErrors, errors);

    if (!hasNoErrors(errors)) {
      return;
    }

    const transactionData = {
      description: formData.description.trim(),
      amount: formData.amount,
      category: formData.category,
      date: formData.date,
      type: selectedType,
    };

    if (editingId) {
      transactions = updateTransaction(transactions, editingId, transactionData);
    } else {
      transactions = addTransaction(transactions, {
        id: generateId(),
        ...transactionData,
      });
    }

    editingId = null;
    selectedType = 'expense';
    resetForm(elements);
    refreshUI();
  }

  // ── Closure: reads/writes transactions and editingId ──
  function handleTableClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) {
      return;
    }

    const row = button.closest('tr');
    const transactionId = row.dataset.id;
    const action = button.dataset.action;

    if (action === 'delete') {
      const transaction = findTransactionById(transactions, transactionId);
      if (!transaction) {
        return;
      }

      const confirmed = window.confirm(
        `Delete "${transaction.description}" (${transaction.type})?`
      );

      if (!confirmed) {
        return;
      }

      transactions = deleteTransaction(transactions, transactionId);

      if (editingId === transactionId) {
        editingId = null;
        selectedType = 'expense';
        resetForm(elements);
      }

      refreshUI();
      return;
    }

    if (action === 'edit') {
      const transaction = findTransactionById(transactions, transactionId);
      if (!transaction) {
        return;
      }

      editingId = transaction.id;
      selectedType = transaction.type;
      fillFormForEdit(elements, transaction);
    }
  }

  // ── Closure: syncs toolbar inputs into the filters object ──
  function handleFilterChange() {
    filters.search = elements.searchInput.value;
    filters.category = elements.categoryFilter.value;
    filters.type = elements.typeFilter.value;
    filters.sort = elements.sortSelect.value;
    refreshUI();
  }

  // ── Closure: arrow callbacks below also close over selectedType & editingId ──
  function init() {
    populateCategoryOptions(elements.categoryInput, elements.categoryFilter);

    elements.dateInput.valueAsDate = new Date();
    updateTypeButtons(elements.typeButtons, selectedType);
    updateSubmitLabel(elements.submitBtn, selectedType, editingId);
    updateFormMode(elements, editingId);

    elements.form.addEventListener('submit', handleFormSubmit);

    elements.typeButtons.forEach((button) => {
      button.addEventListener('click', () => {
        selectedType = button.dataset.type;
        updateTypeButtons(elements.typeButtons, selectedType);
        updateSubmitLabel(elements.submitBtn, selectedType, editingId);
      });
    });

    elements.cancelBtn.addEventListener('click', () => {
      editingId = null;
      selectedType = 'expense';
      resetForm(elements);
    });

    elements.ledgerBody.addEventListener('click', handleTableClick);

    elements.searchInput.addEventListener('input', handleFilterChange);
    elements.categoryFilter.addEventListener('change', handleFilterChange);
    elements.typeFilter.addEventListener('change', handleFilterChange);
    elements.sortSelect.addEventListener('change', handleFilterChange);

    refreshUI();
  }

  return { init };
}

// Boot the app — createExpenseTracker runs once; handlers keep state alive via closure
createExpenseTracker().init();
