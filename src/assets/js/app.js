// Main application JavaScript
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🏠 App loaded!');
    // Initialize Supabase
    await initSupabase();

    // Check if user is authenticated
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    console.log('👤 Current user:', user);
    
    if (!user && !window.location.pathname.includes('/auth/')) {
        window.location.href = '../auth/login.html';
        return;
    }

    // Load components
    loadSidebar();
    loadTopbar();
    loadMobileNav();
    loadModal();

    // Initialize interactive elements
    initToggleSwitches();
    initQuickActions();
});

async function initSupabase() {
    // Wait a little for CDN
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Check if already initialized
    if (window.supabaseClient) {
        console.log('✅ Supabase already initialized');
        return;
    }

    // Initialize Supabase
    if (window.supabase) {
        window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('✅ Supabase initialized!');
    } else {
        console.error('❌ window.supabase not found! CDN failed to load');
    }
}

// Function to load sidebar component
async function loadSidebar() {
    const container = document.getElementById('sidebar-container');
    if (!container) return;

    try {
        // Since we can't fetch file:// URLs easily, we'll create the sidebar programmatically
        container.innerHTML = `
            <aside class="sidebar" id="sidebar">
                <div class="sidebar-header">
                    <div class="sidebar-logo">
                        <div class="logo-icon">
                            <img src="../assets/images/Icon.png" alt="Logo" style="width: 100%; height: 100%; object-fit: contain;">
                        </div>
                        <div>
                            <h1 style="font-size: 20px; font-weight: 700; margin: 0;">Dr. Ian Finance Tracker</h1>
                            <p style="font-size: 12px; color: var(--text-secondary); margin: 0;">Smart Budgeting</p>
                        </div>
                    </div>
                </div>
                <nav class="sidebar-nav">
                    <a href="../dashboard/dashboard.html" class="nav-link" data-page="dashboard">
                        <span class="material-symbols-outlined">dashboard</span>
                        <span>Dashboard</span>
                    </a>
                    <a href="../transactions/transactions.html" class="nav-link" data-page="transactions">
                        <span class="material-symbols-outlined">swap_horiz</span>
                        <span>Transactions</span>
                    </a>
                    <a href="../budgets/budgets.html" class="nav-link" data-page="budgets">
                        <span class="material-symbols-outlined">account_balance_wallet</span>
                        <span>Budgets</span>
                    </a>
                    <a href="../goals/goals.html" class="nav-link" data-page="goals">
                        <span class="material-symbols-outlined">savings</span>
                        <span>Savings Goals</span>
                    </a>
                    <a href="../analytics/reports.html" class="nav-link" data-page="analytics">
                        <span class="material-symbols-outlined">insert_chart</span>
                        <span>Analytics</span>
                    </a>
                    <a href="../settings/profile.html" class="nav-link" data-page="settings">
                        <span class="material-symbols-outlined">settings</span>
                        <span>Settings</span>
                    </a>
                </nav>
                <div class="sidebar-footer">
                    <a href="#" class="nav-link" style="color: var(--error);" id="logoutBtn">
                        <span class="material-symbols-outlined">logout</span>
                        <span>Logout</span>
                    </a>
                </div>
            </aside>
        `;

        // Add logout functionality
        document.getElementById('logoutBtn').addEventListener('click', async function(e) {
            e.preventDefault();
            await window.supabaseClient.auth.signOut();
            window.location.href = '../auth/login.html';
        });

        // Highlight active navigation item
        highlightActiveNav();
    } catch (error) {
        console.error('Error loading sidebar:', error);
    }
}

// Function to load topbar component
async function loadTopbar() {
    const container = document.getElementById('topbar-container');
    if (!container) return;

    try {
        container.innerHTML = `
            <header class="topbar">
                <div style="display: flex; align-items: center; gap: 16px;">
                    <button class="icon-btn" id="menuToggle" style="display: none;">
                        <span class="material-symbols-outlined">menu</span>
                    </button>
                    <div class="search-box">
                        <span class="material-symbols-outlined">search</span>
                        <input type="text" placeholder="Search transactions..." id="searchInput">
                    </div>
                </div>
                <div class="topbar-actions">
                    <button class="icon-btn">
                        <span class="material-symbols-outlined">notifications</span>
                    </button>
                    <div class="user-profile">
                        <div class="user-avatar">JD</div>
                    </div>
                </div>
            </header>
        `;

        // Mobile menu toggle
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');
        if (menuToggle && window.innerWidth <= 768) {
            menuToggle.style.display = 'flex';
            menuToggle.addEventListener('click', function() {
                sidebar.classList.toggle('open');
            });
        }
    } catch (error) {
        console.error('Error loading topbar:', error);
    }
}

// Function to load mobile navigation
async function loadMobileNav() {
    const container = document.getElementById('mobile-nav-container');
    if (!container) return;

    try {
        container.innerHTML = `
            <nav class="mobile-nav">
                <div class="mobile-nav-inner">
                    <a href="../dashboard/dashboard.html" class="mobile-nav-link" data-page="dashboard">
                        <span class="material-symbols-outlined">dashboard</span>
                        <span>Dashboard</span>
                    </a>
                    <a href="../transactions/transactions.html" class="mobile-nav-link" data-page="transactions">
                        <span class="material-symbols-outlined">swap_horiz</span>
                        <span>Transactions</span>
                    </a>
                    <a href="../transactions/add-transaction.html" class="mobile-nav-link" style="position: relative;">
                        <div style="width: 48px; height: 48px; background: linear-gradient(135deg, var(--analytics), var(--success)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: -8px; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);">
                            <span class="material-symbols-outlined" style="color: white; font-size: 28px;">add</span>
                        </div>
                        <span>Add</span>
                    </a>
                    <a href="../goals/goals.html" class="mobile-nav-link" data-page="goals">
                        <span class="material-symbols-outlined">savings</span>
                        <span>Goals</span>
                    </a>
                    <a href="../settings/profile.html" class="mobile-nav-link" data-page="settings">
                        <span class="material-symbols-outlined">settings</span>
                        <span>Settings</span>
                    </a>
                </div>
            </nav>
        `;

        // Highlight active mobile navigation
        highlightActiveMobileNav();
    } catch (error) {
        console.error('Error loading mobile nav:', error);
    }
}

// Function to load modal component
async function loadModal() {
    const container = document.getElementById('modal-container');
    if (!container) return;

    try {
        container.innerHTML = `
            <div class="modal-overlay" id="modalOverlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title" id="modalTitle">Modal Title</h3>
                        <button class="modal-close" id="modalClose">
                            <span class="material-symbols-outlined">close</span>
                        </button>
                    </div>
                    <div class="modal-body" id="modalBody">
                        <!-- Modal content will be inserted here -->
                    </div>
                    <div class="modal-footer" id="modalFooter">
                        <button class="btn-secondary" id="modalCancel">Cancel</button>
                        <button class="btn-primary" id="modalConfirm">Confirm</button>
                    </div>
                </div>
            </div>
        `;

        // Modal close functionality
        const overlay = document.getElementById('modalOverlay');
        const closeBtn = document.getElementById('modalClose');
        const cancelBtn = document.getElementById('modalCancel');

        const closeModal = function() {
            overlay.classList.remove('active');
        };

        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        if (overlay) {
            overlay.addEventListener('click', function(e) {
                if (e.target === overlay) closeModal();
            });
        }
    } catch (error) {
        console.error('Error loading modal:', error);
    }
}

// Function to highlight active navigation item
function highlightActiveNav() {
    const path = window.location.pathname;
    const navLinks = document.querySelectorAll('.sidebar .nav-link');

    navLinks.forEach(link => {
        const page = link.dataset.page;
        if (path.includes(page)) {
            link.classList.add('active');
        }
    });
}

// Function to highlight active mobile navigation
function highlightActiveMobileNav() {
    const path = window.location.pathname;
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

    mobileNavLinks.forEach(link => {
        const page = link.dataset.page;
        if (path.includes(page)) {
            link.classList.add('active');
        }
    });
}

// Initialize toggle switches
function initToggleSwitches() {
    const toggles = document.querySelectorAll('.toggle-switch');
    toggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            this.classList.toggle('active');
        });
    });
}

// Initialize quick actions
function initQuickActions() {
    const fab = document.getElementById('quickAddFab');
    if (fab) {
        fab.addEventListener('click', function() {
            window.location.href = '../transactions/add-transaction.html';
        });
    }
}

// Format currency
function formatCurrency(amount) {
    return '₱' + new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(date);
}
