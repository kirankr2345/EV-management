// Authentication helper functions

/**
 * Get current logged-in user from session storage
 * @returns {Object|null} User object or null if not logged in
 */
function getCurrentUser() {
    try {
        const userJSON = sessionStorage.getItem('user');
        return userJSON ? JSON.parse(userJSON) : null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

/**
 * Check if user is logged in
 * @returns {boolean} True if user is logged in
 */
function isLoggedIn() {
    return getCurrentUser() !== null;
}

/**
 * Logout user
 */
function logout() {
    sessionStorage.removeItem('user');
    window.location.href = 'login.html';
}

/**
 * Redirect to login if not authenticated
 */
function redirectIfNotAuthenticated() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
    }
}

/**
 * Get user display name
 * @returns {string} Username or 'Guest'
 */
function getUserDisplayName() {
    const user = getCurrentUser();
    return user ? user.username : 'Guest';
}

/**
 * Display user info in header (optional helper)
 * Usage: Add a span with id="userDisplay" to your HTML
 */
function displayUserInfo() {
    const userDisplay = document.getElementById('userDisplay');
    if (userDisplay) {
        const user = getCurrentUser();
        if (user) {
            userDisplay.innerHTML = `
                <span>Welcome, ${user.username}!</span>
                <a href="#" onclick="logout(); return false;" style="margin-left: 15px; color: #dc3545; text-decoration: none;">Logout</a>
            `;
        }
    }
}

// Auto-display user info when page loads
document.addEventListener('DOMContentLoaded', function() {
    displayUserInfo();
});
