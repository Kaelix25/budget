// Authentication page functionality with Supabase
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🔐 Auth page loaded!');
    
    // Wait a little for Supabase CDN to fully load
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Initialize Supabase client properly
    if (window.supabase) {
        if (!window.supabaseClient) {
            window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            console.log('✅ Supabase client initialized!');
        } else {
            console.log('✅ Supabase client already initialized');
        }
    } else {
        console.error('❌ window.supabase not found! CDN failed to load.');
    }

    // Toggle password visibility
    initPasswordToggles();

    // Handle login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await handleLogin();
        });
    }

    // Handle register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await handleRegister();
        });
    }

    // Handle forgot password form
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await handleForgotPassword();
        });
    }
});

function initPasswordToggles() {
    console.log('🔑 Initializing password toggles...');
    
    // Toggle password visibility for login page
    const toggleBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    console.log('toggleBtn:', toggleBtn, 'passwordInput:', passwordInput);

    if (toggleBtn && passwordInput) {
        toggleBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Toggle clicked!');
            const type = passwordInput.type === 'password' ? 'text' : 'password';
            passwordInput.type = type;

            const icon = toggleBtn.querySelector('.material-symbols-outlined');
            if (icon) {
                icon.textContent = type === 'password' ? 'visibility' : 'visibility_off';
            } else {
                console.error('Icon not found in toggle button!');
            }
        });
    }

    // Toggle confirm password visibility for register page
    const toggleConfirmBtn = document.getElementById('toggleConfirmPassword');
    const confirmInput = document.getElementById('confirmPassword');

    console.log('toggleConfirmBtn:', toggleConfirmBtn, 'confirmInput:', confirmInput);

    if (toggleConfirmBtn && confirmInput) {
        toggleConfirmBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const type = confirmInput.type === 'password' ? 'text' : 'password';
            confirmInput.type = type;

            const icon = toggleConfirmBtn.querySelector('.material-symbols-outlined');
            if (icon) {
                icon.textContent = type === 'password' ? 'visibility' : 'visibility_off';
            }
        });
    }
}

async function handleLogin() {
    console.log('🔑 Attempting login...');
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const { data, error } = await window.supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            console.error('❌ Login failed:', error);
            alert('Login failed: ' + error.message);
            return;
        }

        console.log('✅ Login successful!');
        // Redirect to dashboard
        window.location.href = '../dashboard/dashboard.html';
    } catch (err) {
        console.error('❌ Login error:', err);
        alert('Error: ' + err.message);
    }
}

async function handleRegister() {
    console.log('📝 Attempting registration...');
    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    try {
        const { data, error } = await window.supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName
                }
            }
        });

        if (error) {
            console.error('❌ Registration failed:', error);
            alert('Registration failed: ' + error.message);
            return;
        }

        console.log('✅ Registration successful!');
        alert('Check your email for verification!');
        window.location.href = 'login.html';
    } catch (err) {
        console.error('❌ Registration error:', err);
        alert('Error: ' + err.message);
    }
}

async function handleForgotPassword() {
    const email = document.getElementById('email').value;

    try {
        const { data, error } = await window.supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/budgetplanner/src/auth/login.html'
        });

        if (error) {
            alert('Failed to send reset email: ' + error.message);
            return;
        }

        alert('Password reset link sent to your email!');
        window.location.href = 'login.html';
    } catch (err) {
        alert('Error: ' + err.message);
    }
}
