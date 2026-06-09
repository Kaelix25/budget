// Savings goals with Supabase
let goals = [];

document.addEventListener('DOMContentLoaded', async function() {
    // Load goals from Supabase
    await loadGoalsFromSupabase();

    // Initialize create goal button
    const createBtn = document.getElementById('createGoalBtn');
    if (createBtn) {
        createBtn.addEventListener('click', showCreateGoalModal);
    }
});

// Fetch goals from Supabase
async function loadGoalsFromSupabase() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) return;

    const { data, error } = await window.supabaseClient
        .from('goals')
        .select('*')
        .order('deadline', { ascending: true });

    if (error) {
        console.error('Error fetching goals:', error);
        return;
    }

    goals = data || [];
    loadGoals();
}

// Load goals
function loadGoals() {
    const container = document.getElementById('goalsContainer');
    if (!container) return;

    container.innerHTML = goals.map(goal => {
        const progress = (goal.current_amount / goal.target_amount) * 100;
        const remaining = goal.target_amount - goal.current_amount;

        return `
            <div class="glass-panel widget" style="padding: 20px; cursor: pointer;" onclick="viewGoal('${goal.id}')">
                <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div style="width: 48px; height: 48px; border-radius: var(--radius-md); background: ${goal.color}20; display: flex; align-items: center; justify-content: center;">
                            <span class="material-symbols-outlined" style="color: ${goal.color}; font-size: 24px;">${goal.icon || 'savings'}</span>
                        </div>
                        <div>
                            <div class="card-title" style="font-size: 16px; font-weight: 700;">${goal.title}</div>
                            <div class="card-subtitle" style="font-size: 13px;">
                                <span class="material-symbols-outlined" style="font-size: 16px; vertical-align: middle;">schedule</span>
                                ${formatDate(goal.deadline)}
                            </div>
                        </div>
                    </div>
                    <button class="icon-btn" style="width: 36px; height: 36px;" onclick="event.stopPropagation();">
                        <span class="material-symbols-outlined" style="font-size: 20px;">more_vert</span>
                    </button>
                </div>
                <div style="margin-bottom: 12px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span style="font-weight: 700; font-size: 18px;">${formatCurrency(goal.current_amount)}</span>
                        <span style="color: var(--text-secondary); font-size: 14px;">of ${formatCurrency(goal.target_amount)}</span>
                    </div>
                    <div style="background: var(--bg-input); height: 10px; border-radius: var(--radius-full); overflow: hidden;">
                        <div style="width: ${progress}%; height: 100%; background: ${goal.color}; border-radius: var(--radius-full); transition: width 0.5s ease;"></div>
                    </div>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 13px; color: var(--text-secondary);">${Math.round(progress)}% complete</span>
                    <button class="btn-primary" style="padding: 8px 16px; font-size: 13px;" onclick="event.stopPropagation(); addToGoal('${goal.id}')">
                        <span class="material-symbols-outlined" style="font-size: 18px; margin-right: 4px;">add</span>
                        Add Funds
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Show create goal modal
function showCreateGoalModal() {
    alert('Create goal modal would open here!');
}

// View goal details
function viewGoal(id) {
    window.location.href = `goal-details.html?id=${id}`;
}

// Add funds to goal
function addToGoal(id) {
    alert(`Add funds to goal with id: ${id}`);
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
