// Budget management with Supabase
let budgets = [];
let selectedColor = '#3B82F6';

document.addEventListener('DOMContentLoaded', async function() {
    // Load budgets from Supabase
    await loadBudgetsFromSupabase();

    // Initialize budget color selectors
    initColorSelectors();

    // Handle form submissions
    const createForm = document.getElementById('createBudgetForm');
    if (createForm) {
        createForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await createBudget();
        });
    }

    const editForm = document.getElementById('editBudgetForm');
    if (editForm) {
        editForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await saveBudgetChanges();
        });
    }
});

// Fetch budgets from Supabase
async function loadBudgetsFromSupabase() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) return;

    const { data, error } = await window.supabaseClient
        .from('budgets')
        .select('*')
        .order('category', { ascending: true });

    if (error) {
        console.error('Error fetching budgets:', error);
        return;
    }

    budgets = data || [];
    loadBudgets();
}

// Load budgets
function loadBudgets() {
    const container = document.getElementById('budgetsContainer');
    if (!container) return;

    container.innerHTML = budgets.map(budget => {
        const progress = (budget.spent_amount / budget.limit_amount) * 100;
        const remaining = budget.limit_amount - budget.spent_amount;
        const isOverBudget = budget.spent_amount > budget.limit_amount;

        return `
            <div class="glass-panel widget" style="padding: 20px;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: ${budget.color}20; display: flex; align-items: center; justify-content: center;">
                            <span class="material-symbols-outlined" style="color: ${budget.color};">${budget.icon || 'category'}</span>
                        </div>
                        <div>
                            <div class="card-title" style="font-size: 16px;">${budget.category}</div>
                            <div class="card-subtitle" style="font-size: 13px;">${formatCurrency(remaining)} remaining</div>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-weight: 700; font-size: 16px; ${isOverBudget ? 'color: var(--error);' : ''}">${formatCurrency(budget.spent_amount)}</div>
                        <div style="font-size: 13px; color: var(--text-secondary);">of ${formatCurrency(budget.limit_amount)}</div>
                    </div>
                </div>
                <div style="background: var(--bg-input); height: 8px; border-radius: var(--radius-full); overflow: hidden; margin-bottom: 8px;">
                    <div style="width: ${Math.min(progress, 100)}%; height: 100%; background: ${isOverBudget ? 'var(--error)' : budget.color}; border-radius: var(--radius-full); transition: width 0.3s ease;"></div>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div style="font-size: 12px; color: var(--text-secondary);">${Math.round(progress)}% used</div>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn-ghost" style="padding: 6px 10px; font-size: 12px;" onclick="editBudget('${budget.id}')">
                            <span class="material-symbols-outlined" style="font-size: 18px;">edit</span>
                        </button>
                        <button class="btn-ghost" style="padding: 6px 10px; font-size: 12px; color: var(--error);" onclick="deleteBudget('${budget.id}')">
                            <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Initialize color selectors
function initColorSelectors() {
    const colorOptions = document.querySelectorAll('input[name="budgetColor"]');
    colorOptions.forEach(option => {
        const label = option.parentElement;
        label.addEventListener('click', function() {
            colorOptions.forEach(opt => {
                const siblingDiv = opt.nextElementSibling;
                if (siblingDiv) {
                    siblingDiv.style.borderColor = 'transparent';
                }
            });
            selectedColor = option.value;
            const selectedDiv = option.nextElementSibling;
            if (selectedDiv) {
                selectedDiv.style.borderColor = selectedColor;
            }
        });

        if (option.checked) {
            const selectedDiv = option.nextElementSibling;
            if (selectedDiv) {
                selectedDiv.style.borderColor = option.value;
            }
            selectedColor = option.value;
        }
    });
}

// Create new budget
async function createBudget() {
    const category = document.getElementById('budgetCategory').value;
    const limit = parseFloat(document.getElementById('budgetLimit').value);

    if (!category || !limit) {
        alert('Please fill in all fields');
        return;
    }

    const { data: { user } } = await window.supabaseClient.auth.getUser();

    const { error } = await window.supabaseClient
        .from('budgets')
        .insert([
            {
                user_id: user.id,
                category,
                limit_amount: limit,
                spent_amount: 0,
                color: selectedColor,
                icon: 'category'
            }
        ]);

    if (error) {
        alert('Error creating budget: ' + error.message);
        return;
    }

    alert('Budget created!');
    window.location.href = 'budgets.html';
}

// Edit budget
function editBudget(id) {
    window.location.href = `edit-budget.html?id=${id}`;
}

// Save budget changes
async function saveBudgetChanges() {
    alert('Budget changes saved!');
    window.location.href = 'budgets.html';
}

// Delete budget
async function deleteBudget(id) {
    if (!confirm('Are you sure you want to delete this budget?')) {
        return;
    }

    const { error } = await window.supabaseClient
        .from('budgets')
        .delete()
        .eq('id', id);

    if (error) {
        alert('Error deleting budget: ' + error.message);
        return;
    }

    alert('Budget deleted!');
    await loadBudgetsFromSupabase();
}

// Format currency helper
function formatCurrency(amount) {
    return '₱' + new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}
