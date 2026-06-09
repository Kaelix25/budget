// Dashboard functionality with Supabase
let transactions = [];
let budgets = [];
let goals = [];
let incomeExpenseChart = null;

document.addEventListener('DOMContentLoaded', async function() {
    // Load data from Supabase
    await loadDashboardData();

    // Initialize charts
    initIncomeExpenseChart();
});

async function loadDashboardData() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) return;

    // Fetch transactions
    const { data: transData, error: transError } = await window.supabaseClient
        .from('transactions')
        .select('*')
        .order('transaction_date', { ascending: false })
        .limit(5);

    if (transError) {
        console.error('Error fetching transactions:', transError);
    } else {
        transactions = transData || [];
        loadRecentTransactions();
    }

    // Calculate and update stats
    await calculateStats();
    
    // Update chart with real data
    await updateChart();
}

// Load recent transactions
function loadRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    if (!container) return;

    if (transactions.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No transactions yet</p>';
        return;
    }

    container.innerHTML = transactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-icon ${transaction.type}">
                <span class="material-symbols-outlined">
                    ${transaction.type === 'income' ? 'trending_up' : 'trending_down'}
                </span>
            </div>
            <div class="transaction-details">
                <div class="transaction-title">${transaction.title}</div>
                <div class="transaction-category">${transaction.category}</div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
            </div>
        </div>
    `).join('');
}

async function calculateStats() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();

    // Calculate income and expenses for current month
    const currentDate = new Date();
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).toISOString().split('T')[0];

    const { data: monthlyTrans } = await window.supabaseClient
        .from('transactions')
        .select('*')
        .gte('transaction_date', firstDay)
        .lte('transaction_date', lastDay);

    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    if (monthlyTrans) {
        monthlyTrans.forEach(t => {
            if (t.type === 'income') {
                monthlyIncome += t.amount;
            } else {
                monthlyExpenses += t.amount;
            }
        });
    }

    // Fetch total balance (all time)
    const { data: allTrans } = await window.supabaseClient
        .from('transactions')
        .select('*');

    let totalIncome = 0;
    let totalExpenses = 0;

    if (allTrans) {
        allTrans.forEach(t => {
            if (t.type === 'income') {
                totalIncome += t.amount;
            } else {
                totalExpenses += t.amount;
            }
        });
    }

    const totalBalance = totalIncome - totalExpenses;
    const remainingBudget = monthlyIncome - monthlyExpenses;

    // Update the DOM
    const balanceEl = document.getElementById('balanceValue');
    const incomeEl = document.getElementById('incomeValue');
    const expenseEl = document.getElementById('expenseValue');
    const budgetEl = document.getElementById('budgetValue');

    if (balanceEl) balanceEl.textContent = formatCurrency(totalBalance);
    if (incomeEl) incomeEl.textContent = formatCurrency(monthlyIncome);
    if (expenseEl) expenseEl.textContent = formatCurrency(monthlyExpenses);
    if (budgetEl) budgetEl.textContent = formatCurrency(remainingBudget);
}

// Update chart with real data
async function updateChart() {
    if (!incomeExpenseChart) return;
    
    const currentDate = new Date();
    const labels = [];
    const incomeData = [];
    const expenseData = [];

    // Get last 6 months of data
    for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        labels.push(date.toLocaleString('default', { month: 'short' }));
        
        const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split('T')[0];
        
        const { data: monthTrans } = await window.supabaseClient
            .from('transactions')
            .select('*')
            .gte('transaction_date', firstDay)
            .lte('transaction_date', lastDay);
        
        let monthlyIncome = 0;
        let monthlyExpenses = 0;
        
        if (monthTrans) {
            monthTrans.forEach(t => {
                if (t.type === 'income') {
                    monthlyIncome += t.amount;
                } else {
                    monthlyExpenses += t.amount;
                }
            });
        }
        
        incomeData.push(monthlyIncome);
        expenseData.push(monthlyExpenses);
    }
    
    incomeExpenseChart.data.labels = labels;
    incomeExpenseChart.data.datasets[0].data = incomeData;
    incomeExpenseChart.data.datasets[1].data = expenseData;
    incomeExpenseChart.update();
}

// Initialize Income vs Expense Chart
function initIncomeExpenseChart() {
    const ctx = document.getElementById('incomeExpenseChart');
    if (!ctx) return;

    incomeExpenseChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Income',
                    data: [0, 0, 0, 0, 0, 0],
                    backgroundColor: 'rgba(34, 197, 94, 0.8)',
                    borderRadius: 8
                },
                {
                    label: 'Expenses',
                    data: [0, 0, 0, 0, 0, 0],
                    backgroundColor: 'rgba(239, 68, 68, 0.8)',
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#e1e2ec',
                        font: { family: 'Geist' }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        color: '#94a3b8',
                        callback: value => '₱' + value.toLocaleString()
                    }
                }
            }
        }
    });
}

// Format currency helper
function formatCurrency(amount) {
    return '₱' + new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}
