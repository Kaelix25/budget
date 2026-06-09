// Analytics and reports functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all charts
    initIncomeExpenseChart();
    initCategoryPieChart();
    initSpendingTrendChart();
});

// Initialize Income vs Expense Chart
function initIncomeExpenseChart() {
    const ctx = document.getElementById('incomeExpenseChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Income',
                    data: [7200, 7800, 7500, 8100, 8800, 9700],
                    backgroundColor: 'rgba(34, 197, 94, 0.8)',
                    borderRadius: 8
                },
                {
                    label: 'Expenses',
                    data: [3800, 4200, 3600, 3900, 3500, 3249],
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
                        callback: value => '$' + value.toLocaleString()
                    }
                }
            }
        }
    });
}

// Initialize Category Pie Chart
function initCategoryPieChart() {
    const ctx = document.getElementById('categoryPieChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Food', 'Transportation', 'Bills', 'Entertainment', 'Education', 'Others'],
            datasets: [
                {
                    data: [450, 180, 1120, 85, 99, 315.5],
                    backgroundColor: [
                        '#3B82F6',
                        '#22C55E',
                        '#F59E0B',
                        '#8B5CF6',
                        '#EC4899',
                        '#06B6D4'
                    ],
                    borderWidth: 0,
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#e1e2ec',
                        font: { family: 'Geist' },
                        padding: 16
                    }
                }
            }
        }
    });
}

// Initialize Spending Trend Chart
function initSpendingTrendChart() {
    const ctx = document.getElementById('spendingTrendChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [
                {
                    label: 'Spending',
                    data: [850, 720, 920, 759.5],
                    borderColor: '#3B82F6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#3B82F6',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5
                },
                {
                    label: 'Average',
                    data: [812, 812, 812, 812],
                    borderColor: 'rgba(148, 163, 184, 0.5)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false,
                    pointRadius: 0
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
                        callback: value => '$' + value
                    }
                }
            }
        }
    });
}
