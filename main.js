/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 * JavaScript murni untuk submission Dicoding.
 * Struktur data transaksi:
 * { id, title, amount, date, type }
 */

const STORAGE_KEY = 'expenseTrackerTransactions';

let transactions = loadTransactions();
let editingTransactionId = null;

// Ambil elemen DOM utama.
const transactionForm = document.getElementById('transactionForm');
const titleInput = document.getElementById('transactionFormTitleInput');
const amountInput = document.getElementById('transactionFormAmountInput');
const dateInput = document.getElementById('transactionFormDateInput');
const typeSelect = document.getElementById('transactionFormTypeSelect');
const submitButton = document.querySelector('[data-testid="transactionFormSubmitButton"]');
const incomeList = document.getElementById('incomeList');
const expenseList = document.getElementById('expenseList');
const searchForm = document.getElementById('searchTransactionForm');
const searchInput = document.getElementById('searchTransactionFormTitleInput');

const balanceElement = document.querySelector('.tracker-summary__balance-amount');
const incomeElement = document.querySelector('.tracker-summary__stat-amount--income');
const expenseElement = document.querySelector('.tracker-summary__stat-amount--expense');
const greetingElement = document.querySelector('.tracker-header__greeting');

// Ganti username pada nilai ini sebelum submit jika username Dicoding kamu berbeda.
const DICODING_NAME = 'SYAH NUR FAJRI';
const DICODING_USERNAME = 'syah_nur_fajriu3mq';
if (greetingElement) {
  greetingElement.innerHTML = `Halo, <strong>${DICODING_NAME} (${DICODING_USERNAME})</strong>`;
}

if (dateInput && !dateInput.value) {
  dateInput.value = getToday();
}

function getToday() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function generateId() {
  return String(Date.now()) + String(Math.random()).slice(2, 8);
}

function loadTransactions() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) return [];

  try {
    const parsedData = JSON.parse(savedData);
    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    console.error('Data localStorage tidak valid:', error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date) {
  if (!date) return '-';

  const parsedDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

function getFilteredTransactions() {
  const keyword = searchInput.value.trim().toLowerCase();

  if (!keyword) return transactions;

  return transactions.filter((transaction) =>
    transaction.title.toLowerCase().includes(keyword)
  );
}

/**
 * ========================================================
 * Kriteria 1: Manipulasi DOM untuk Form dan Daftar Transaksi
 * ========================================================
 */
function createTransactionElement(transaction) {
  const item = document.createElement('div');
  item.className = 'tracker-transaction-item';
  item.setAttribute('data-testid', 'transactionItem');
  item.dataset.transactionId = transaction.id;

  const icon = document.createElement('div');
  icon.className = `tracker-transaction-item__icon tracker-transaction-item__icon--${transaction.type}`;
  icon.textContent = transaction.type === 'income' ? '↓' : '↑';
  icon.setAttribute('aria-hidden', 'true');

  const detail = document.createElement('div');
  detail.className = 'tracker-transaction-item__detail';

  const title = document.createElement('h3');
  title.className = 'tracker-transaction-item__title';
  title.setAttribute('data-testid', 'transactionItemTitle');
  title.textContent = transaction.title;

  const date = document.createElement('p');
  date.className = 'tracker-transaction-item__date';
  date.setAttribute('data-testid', 'transactionItemDate');
  date.textContent = `Tanggal: ${formatDate(transaction.date)}`;

  const typeText = document.createElement('p');
  typeText.className = 'tracker-transaction-item__date';
  typeText.setAttribute('data-testid', 'transactionItemType');
  typeText.textContent = `Tipe: ${transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`;

  detail.append(title, date, typeText);

  const right = document.createElement('div');
  right.className = 'tracker-transaction-item__right';

  const amount = document.createElement('p');
  amount.className = `tracker-transaction-item__amount tracker-transaction-item__amount--${transaction.type}`;
  amount.setAttribute('data-testid', 'transactionItemAmount');
  amount.textContent = `${transaction.type === 'income' ? '+' : '-'} ${formatRupiah(transaction.amount)}`;

  const actions = document.createElement('div');
  actions.className = 'tracker-transaction-item__actions';

  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.className = 'tracker-transaction-item__btn';
  editButton.setAttribute('data-testid', 'transactionItemEditButton');
  editButton.textContent = 'Edit';
  editButton.addEventListener('click', () => startEditTransaction(transaction.id));

  const editTypeButton = document.createElement('button');
  editTypeButton.type = 'button';
  editTypeButton.className = 'tracker-transaction-item__btn';
  editTypeButton.setAttribute('data-testid', 'transactionItemEditTypeButton');
  editTypeButton.textContent = 'Ubah Tipe';
  editTypeButton.addEventListener('click', () => toggleTransactionType(transaction.id));

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'tracker-transaction-item__btn';
  deleteButton.setAttribute('data-testid', 'transactionItemDeleteButton');
  deleteButton.textContent = 'Hapus';
  deleteButton.addEventListener('click', () => deleteTransaction(transaction.id));

  actions.append(editButton, editTypeButton, deleteButton);
  right.append(amount, actions);
  item.append(icon, detail, right);

  return item;
}

function renderTransactions() {
  incomeList.replaceChildren();
  expenseList.replaceChildren();

  const filteredTransactions = getFilteredTransactions();

  filteredTransactions.forEach((transaction) => {
    const transactionElement = createTransactionElement(transaction);

    if (transaction.type === 'income') {
      incomeList.appendChild(transactionElement);
    } else {
      expenseList.appendChild(transactionElement);
    }
  });
}

function updateDashboard() {
  const totalIncome = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const totalExpense = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const balance = totalIncome - totalExpense;

  balanceElement.textContent = formatRupiah(balance);
  incomeElement.textContent = formatRupiah(totalIncome);
  expenseElement.textContent = formatRupiah(totalExpense);
}

function resetForm() {
  transactionForm.reset();
  dateInput.value = getToday();
  typeSelect.value = 'income';
  editingTransactionId = null;
  submitButton.textContent = 'Simpan';
}

function startEditTransaction(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) return;

  editingTransactionId = id;
  titleInput.value = transaction.title;
  amountInput.value = transaction.amount;
  dateInput.value = transaction.date;
  typeSelect.value = transaction.type;
  submitButton.textContent = 'Simpan Perubahan';
  titleInput.focus();
}

transactionForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;
  const type = typeSelect.value;

  if (title === '') {
    alert('Judul transaksi tidak boleh kosong.');
    titleInput.focus();
    return;
  }

  if (!Number.isFinite(amount) || amount < 1) {
    alert('Nominal transaksi harus lebih dari atau sama dengan Rp1.');
    amountInput.focus();
    return;
  }

  if (!date) {
    alert('Tanggal transaksi wajib diisi.');
    dateInput.focus();
    return;
  }

  if (editingTransactionId) {
    const transactionIndex = transactions.findIndex(
      (transaction) => transaction.id === editingTransactionId
    );

    if (transactionIndex !== -1) {
      transactions[transactionIndex] = {
        ...transactions[transactionIndex],
        title,
        amount,
        date,
        type,
      };
    }
  } else {
    transactions.push({
      id: generateId(),
      title,
      amount,
      date,
      type,
    });
  }

  saveTransactions();
  resetForm();
  document.dispatchEvent(new Event('transaction:updated'));
});

/**
 * ========================================================
 * Kriteria 2: Web Storage API
 * ========================================================
 */
function deleteTransaction(id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  document.dispatchEvent(new Event('transaction:updated'));
}

function toggleTransactionType(id) {
  transactions = transactions.map((transaction) => {
    if (transaction.id !== id) return transaction;

    return {
      ...transaction,
      type: transaction.type === 'income' ? 'expense' : 'income',
    };
  });

  saveTransactions();
  document.dispatchEvent(new Event('transaction:updated'));
}

/**
 * Satu custom event listener menjadi penghubung perubahan data
 * dengan pembaruan seluruh tampilan.
 */
document.addEventListener('transaction:updated', () => {
  renderTransactions();
  updateDashboard();
});

/**
 * ========================================================
 * Kriteria 3: Fitur Interaktif — Pencarian
 * ========================================================
 */
searchInput.addEventListener('input', () => {
  renderTransactions();
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  renderTransactions();
});

// Render awal setelah data dimuat dari localStorage.
document.dispatchEvent(new Event('transaction:updated'));
