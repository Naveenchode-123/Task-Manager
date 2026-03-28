document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signup-form');
    
    // Clear out user object if they land here to ensure logged-out state initially
    if (localStorage.getItem('nexus_current_user')) {
        // Option: we could auto-redirect, but user came to signup by choice or by logging out
        // Let's just clear to be safe
        localStorage.removeItem('nexus_current_user');
    }

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            
            if (password !== confirmPassword) {
                alert('Passwords do not match. Please try again.');
                return;
            }
            
            // Save user to simulated local "database"
            const user = {
                id: 'user-' + Date.now(),
                name: name,
                email: email
            };
            
            localStorage.setItem('nexus_current_user', JSON.stringify(user));
            
            // Show brief success interaction
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating...';
            submitBtn.style.opacity = '0.8';
            submitBtn.disabled = true;
            
            // Redirect to dashboard after a short delay
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 800);
        });
    }
});
