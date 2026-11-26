import { supabase } from './supabase-client.js';

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Logging in...';
        submitBtn.disabled = true;

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) throw error;

            showLoginMessage('Login successful! Redirecting...', 'success');

            setTimeout(() => {
                window.location.href = 'admin.html';
            }, 1000);
        } catch (error) {
            console.error('Login error:', error);
            showLoginMessage('Invalid email or password.', 'error');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

function showLoginMessage(message, type) {
    const messageDiv = document.getElementById('loginMessage');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = 'submission-message ' + type;
    }
}

// Check if already logged in
async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();

    if (session) {
        window.location.href = 'admin.html';
    }
}

// If on login page and already authenticated, redirect
checkAuth();
