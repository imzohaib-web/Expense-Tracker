/**
 * ui.js
 * DOM updates, rendering, and user interface helpers.
 */

import { CATEGORIES, calculateTotals, escapeHtml, formatCurrency, formatDate } from './utils.js';

/** Cache all elements the app needs to update */
export function getElements() {
  return {
    form: document.getElementById('transaction-form'),
    descInput: document.getElementById('desc-input'),
    amountInput: document.getElementById('amount-input'),
    categoryInput: document.getElementById('category-input'),
    dateInput: document.getElementById('date-input'),
    submitBtn: document.getElementById('submit-btn'),
    typeButtons: document.querySelectorAll('.type-btn'),
    searchInput: document.getElementById('search-input'),
    categoryFilter: document.getElementById('category-filter'),
    typeFilter: document.getElementById('type-filter'),
    sortSelect: document.getElementById('sort-select'),
    ledgerBody: document.getElementById('ledger-body'),
    emptyState: document.getElementById('empty-state'),
    filteredEmptyState: document.getElementById('filtered-empty-state'),
    balanceEl: document.getElementById('balance-value'),
    incomeEl: document.getElementById('income-total'),
    expenseEl: document.getElementById('expense-total'),
    formErrors: document.getElementById('form-errors'),
    formTitle: document.getElementById('form-title'),
    formSubtitle: document.getElementById('form-subtitle'),
    cancelBtn: document.getElementById('cancel-btn'),
    ledgerTable: document.getElementById('ledger-table'),
  };
}

/** Fill category dropdowns in the form and filter bar */
export function populateCategoryOptions(categoryInput, categoryFilter) {
  CATEGORIES.forEach((category) => {
    const formOption = document.createElement('option');
    formOption.value = category;
    formOption.textContent = category;
    categoryInput.appendChild(formOption);

    const filterOption = document.createElement('option');
    filterOption.value = category;
    filterOption.textContent = category;
    categoryFilter.appendChild(filterOption);
  });
}

/** Highlight the active income/expense button */
export function updateTypeButtons(typeButtons, selectedType) {
  typeButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.type === selectedType);
  });
}

/** Switch form panel between add and edit modes */
export function updateFormMode(elements, editingId) {
  const isEditing = Boolean(editingId);

  elements.formTitle.textContent = isEditing ? 'Edit Transaction' : 'Add Transaction';
  elements.formSubtitle.textContent = isEditing
    ? 'Update the selected entry, or cancel to add a new one.'
    : 'Record a new income or expense entry.';
  elements.cancelBtn.hidden = !isEditing;
}

/** Change submit button text for add/edit modes */
export function updateSubmitLabel(submitBtn, selectedType, editingId) {
  if (editingId) {
    submitBtn.textContent = selectedType === 'income' ? 'Update Income' : 'Update Expense';
    submitBtn.classList.add('is-editing');
    return;
  }

  submitBtn.textContent = selectedType === 'income' ? 'Add Income' : 'Add Expense';
  submitBtn.classList.remove('is-editing');
}

/** Show validation messages under the form */
export function showFormErrors(formErrors, errors) {
  const messages = Object.values(errors);

  if (messages.length === 0) {
    formErrors.hidden = true;
    formErrors.textContent = '';
    return;
  }

  formErrors.hidden = false;
  formErrors.innerHTML = messages.map((message) => `<p>${escapeHtml(message)}</p>`).join('');
}

/** Update dashboard summary cards */
export function renderSummary(elements, transactions) {
  const totals = calculateTotals(transactions);

  elements.balanceEl.textContent = formatCurrency(totals.balance);
  elements.incomeEl.textContent = formatCurrency(totals.income);
  elements.expenseEl.textContent = formatCurrency(totals.expense);
}

/** Build one table row for a transaction */
function createTransactionRow(transaction) {
  const row = document.createElement('tr');
  row.dataset.id = transaction.id;

  const isIncome = transaction.type === 'income';
  const typeClass = isIncome ? 'is-income' : 'is-expense';
  const amountPrefix = isIncome ? '+' : '−';

  row.innerHTML = `
    <td>${escapeHtml(transaction.description)}</td>
    <td class="amount-cell ${typeClass}">
      ${amountPrefix}${formatCurrency(transaction.amount)}
    </td>
    <td>${escapeHtml(transaction.category)}</td>
    <td>${formatDate(transaction.date)}</td>
    <td>
      <span class="type-badge ${typeClass}">${transaction.type}</span>
    </td>
    <td class="action-cell">
      <button class="btn-edit" data-action="edit" type="button">Edit</button>
      <button class="btn-delete" data-action="delete" type="button">Delete</button>
    </td>
  `;

  return row;
}

/**
 * Render the transaction table and empty states.
 * `allTransactions` is used for the "no data at all" message.
 * `visibleTransactions` is the filtered list shown in the table.
 */
export function renderTransactions(elements, allTransactions, visibleTransactions) {
  const hasAnyTransactions = allTransactions.length > 0;
  const hasVisibleTransactions = visibleTransactions.length > 0;

  elements.emptyState.hidden = hasAnyTransactions;
  elements.filteredEmptyState.hidden = !hasAnyTransactions || hasVisibleTransactions;
  elements.ledgerTable.hidden = !hasAnyTransactions;
  elements.ledgerBody.innerHTML = '';

  visibleTransactions.forEach((transaction) => {
    elements.ledgerBody.appendChild(createTransactionRow(transaction));
  });
}

/** Reset the form back to "add expense" mode */
export function resetForm(elements, selectedType = 'expense') {
  elements.form.reset();
  elements.dateInput.valueAsDate = new Date();
  showFormErrors(elements.formErrors, {});
  updateTypeButtons(elements.typeButtons, selectedType);
  updateSubmitLabel(elements.submitBtn, selectedType, null);
  updateFormMode(elements, null);
}

/** Fill the form when the user clicks Edit */
export function fillFormForEdit(elements, transaction) {
  elements.descInput.value = transaction.description;
  elements.amountInput.value = transaction.amount;
  elements.categoryInput.value = transaction.category;
  elements.dateInput.value = transaction.date.slice(0, 10);

  updateTypeButtons(elements.typeButtons, transaction.type);
  updateSubmitLabel(elements.submitBtn, transaction.type, transaction.id);
  updateFormMode(elements, transaction.id);
  showFormErrors(elements.formErrors, {});
  elements.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  elements.descInput.focus();
}
