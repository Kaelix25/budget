// Transactions management with Supabase
let filteredTransactions = [];
let selectedType = 'all';
let selectedCategory = '';

document.addEventListener('DOMContentLoaded', async function() {
    // Load transactions from Supabase
    await loadTransactionsFromSupabase();

    // Initialize filters
    initFilters();

    // Initialize type toggle for add transaction
    initTypeToggle();

    // Set default date for new transaction
    const dateInput = document.getElementById('transactionDate');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }

    // Handle form submission for new transaction
    const addForm = document.getElementById('addTransactionForm');
    if (addForm) {
        addForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await addTransaction();
        });
    }
});

// Fetch transactions from Supabase
async function loadTransactionsFromSupabase() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) return;

    const { data, error } = await window.supabaseClient
        .from('transactions')
        .select('*')
        .order('transaction_date', { ascending: false });

    if (error) {
        console.error('Error fetching transactions:', error);
        return;
    }

    filteredTransactions = data || [];
    loadTransactions();
}

// Load transactions
function loadTransactions() {
    loadTransactionsTable();
    loadMobileTransactions();
}

// Load desktop table
function loadTransactionsTable() {
    const tableBody = document.getElementById('transactionsTableBody');
    if (!tableBody) return;

    if (filteredTransactions.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px; color: var(--text-secondary);">No transactions yet</td></tr>';
        return;
    }

    tableBody.innerHTML = filteredTransactions.map(transaction => `
        <tr>
            <td>
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="width: 40px; height: 40px; border-radius: var(--radius-md); background: ${transaction.type === 'income' ? 'var(--success-light)' : 'var(--error-light)'}; display: flex; align-items: center; justify-content: center;">
                        <span class="material-symbols-outlined" style="color: ${transaction.type === 'income' ? 'var(--success)' : 'var(--error)'}; font-size: 20px;">
                            ${transaction.type === 'income' ? 'trending_up' : 'trending_down'}
                        </span>
                    </div>
                    <div>
                        <div style="font-weight: 600;">${transaction.title}</div>
                        <div style="font-size: 13px; color: var(--text-secondary);">${transaction.category}</div>
                    </div>
                </div>
            </td>
            <td style="color: var(--text-secondary); font-family: Geist, monospace;">${formatDate(transaction.transaction_date)}</td>
            <td><span class="badge-${transaction.type === 'income' ? 'success' : 'error'}">${transaction.category}</span></td>
            <td style="text-align: right; font-family: Geist, monospace; font-weight: 700; ${transaction.type === 'income' ? 'color: var(--success);' : 'color: var(--error);'}">
                ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
            </td>
            <td style="text-align: right;">
                <div style="display: flex; gap: 8px; justify-content: flex-end;">
                    <button class="btn-ghost" style="padding: 6px;" onclick="viewTransaction('${transaction.id}')">
                        <span class="material-symbols-outlined" style="font-size: 20px;">visibility</span>
                    </button>
                    <button class="btn-ghost" style="padding: 6px;" onclick="editTransaction('${transaction.id}')">
                        <span class="material-symbols-outlined" style="font-size: 20px;">edit</span>
                    </button>
                    <button class="btn-ghost" style="padding: 6px; color: var(--error);" onclick="deleteTransaction('${transaction.id}')">
                        <span class="material-symbols-outlined" style="font-size: 20px;">delete</span>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Load mobile transaction list
function loadMobileTransactions() {
    const container = document.getElementById('mobileTransactions');
    if (!container) return;

    if (filteredTransactions.length === 0) {
        container.innerHTML = '<div class="glass-panel" style="padding: 40px; text-align: center; color: var(--text-secondary);">No transactions yet</div>';
        return;
    }

    container.innerHTML = filteredTransactions.map(transaction => `
        <div class="glass-panel" style="padding: 16px; margin-bottom: 12px;">
            <div class="transaction-item" style="padding: 0; background: transparent;">
                <div class="transaction-icon ${transaction.type}">
                    <span class="material-symbols-outlined">
                        ${transaction.type === 'income' ? 'trending_up' : 'trending_down'}
                    </span>
                </div>
                <div class="transaction-details" style="min-width: 0;">
                    <div class="transaction-title">${transaction.title}</div>
                    <div class="transaction-category">${transaction.category} • ${formatDate(transaction.transaction_date)}</div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
                </div>
            </div>
        </div>
    `).join('');
}

// Initialize filters
function initFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedType = this.dataset.filter;
            applyFilters();
        });
    });

    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', function() {
            selectedCategory = this.value;
            applyFilters();
        });
    }
}

// Apply filters
async function applyFilters() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    let query = window.supabaseClient.from('transactions').select('*');

    if (selectedType !== 'all') {
        query = query.eq('type', selectedType);
    }
    if (selectedCategory) {
        query = query.eq('category', selectedCategory);
    }

    const { data, error } = await query.order('transaction_date', { ascending: false });

    if (error) {
        console.error('Error filtering transactions:', error);
        return;
    }

    filteredTransactions = data || [];
    loadTransactions();
}

// Initialize type toggle for add transaction
function initTypeToggle() {
    const typeButtons = document.querySelectorAll('.type-btn');
    typeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            typeButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Add new transaction
async function addTransaction() {
    const title = document.getElementById('transactionTitle').value;
    const amount = parseFloat(document.getElementById('transactionAmount').value);
    const category = document.getElementById('transactionCategory').value;
    const transactionDate = document.getElementById('transactionDate').value;
    const description = document.getElementById('transactionDescription').value;
    const type = document.querySelector('.type-btn.active')?.dataset.type || 'expense';

    const { data: { user } } = await window.supabaseClient.auth.getUser();

    const { error } = await window.supabaseClient
        .from('transactions')
        .insert([
            {
                user_id: user.id,
                title,
                category,
                type,
                amount,
                transaction_date: transactionDate,
                description
            }
        ]);

    if (error) {
        alert('Error adding transaction: ' + error.message);
        return;
    }

    alert('Transaction added!');
    window.location.href = 'transactions.html';
}

// View transaction
function viewTransaction(id) {
    window.location.href = `transaction-details.html?id=${id}`;
}

// Edit transaction
function editTransaction(id) {
    alert('Edit transaction with id: ' + id);
}

// Delete transaction
async function deleteTransaction(id) {
    if (!confirm('Are you sure you want to delete this transaction?')) {
        return;
    }

    const { error } = await window.supabaseClient
        .from('transactions')
        .delete()
        .eq('id', id);

    if (error) {
        alert('Error deleting transaction: ' + error.message);
        return;
    }

    alert('Transaction deleted!');
    await loadTransactionsFromSupabase();
}

// Format currency helper
function formatCurrency(amount) {
    return '₱' + new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Format date helper
function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(date);
}
