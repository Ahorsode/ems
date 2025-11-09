/**
 * Authentication UI Manager
 * Handles user menu, login/logout display
 */

document.addEventListener('DOMContentLoaded', function() {
    renderUserMenu();
});

/**
 * Render user menu based on auth state
 */
function renderUserMenu() {
    const userMenu = document.getElementById('userMenu');
    if (!userMenu) return;

    // Check if user is authenticated
    if (AuthAPI.isAuthenticated()) {
        const user = AuthAPI.getCurrentUser();
        userMenu.innerHTML = `
            <button class="icon-btn" onclick="toggleUserDropdown()">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                </svg>
            </button>
            <div id="userDropdown" class="user-dropdown" style="display: none;">
                <div class="dropdown-header">
                    <div class="user-info">
                        <div class="user-name">${user.email}</div>
                        <div class="user-role">${user.role}</div>
                    </div>
                </div>
                <div class="dropdown-divider"></div>
                <a href="#" class="dropdown-item" onclick="goToDashboard(event)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                        <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                    </svg>
                    Dashboard
                </a>
                <a href="#" class="dropdown-item" onclick="viewMyTickets(event)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                    </svg>
                    My Tickets
                </a>
                <div class="dropdown-divider"></div>
                <a href="#" class="dropdown-item" onclick="handleLogout(event)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Logout
                </a>
            </div>
        `;
    } else if (GuestManager.isGuestMode()) {
        // Guest mode
        const guestType = GuestManager.getGuestType();
        userMenu.innerHTML = `
            <span style="color: var(--color-text-secondary); font-size: 0.875rem; margin-right: 1rem;">
                👤 Guest ${guestType === 'organizer' ? 'Organizer' : 'User'}
            </span>
            <a href="login.html" class="btn-primary" style="text-decoration: none; padding: 0.6rem 1.2rem;">Login</a>
        `;
    } else {
        // Not authenticated
        userMenu.innerHTML = `
            <a href="register.html" style="color: var(--color-text-secondary); text-decoration: none; margin-right: 1rem; font-weight: 500;">Sign Up</a>
            <a href="login.html" class="btn-primary" style="text-decoration: none; padding: 0.6rem 1.2rem;">Login</a>
        `;
    }

    // Add dropdown styles if not already added
    if (!document.getElementById('dropdownStyles')) {
        addDropdownStyles();
    }
}

/**
 * Toggle user dropdown
 */
function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
}

/**
 * Close dropdown when clicking outside
 */
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('userDropdown');
    const userMenu = document.getElementById('userMenu');
    
    if (dropdown && userMenu && !userMenu.contains(event.target)) {
        dropdown.style.display = 'none';
    }
});

/**
 * Go to dashboard based on role
 */
function goToDashboard(event) {
    event.preventDefault();
    const user = AuthAPI.getCurrentUser();
    
    if (user.role === 'admin') {
        window.location.href = '../admin/index3.html';
    } else if (user.role === 'organizer') {
        window.location.href = '../organizer/index.html';
    } else {
        alert('Attendee dashboard coming soon!');
    }
}

/**
 * View my tickets
 */
function viewMyTickets(event) {
    event.preventDefault();
    alert('My Tickets page coming soon!');
}

/**
 * Handle logout
 */
function handleLogout(event) {
    event.preventDefault();
    
    if (confirm('Are you sure you want to logout?')) {
        AuthAPI.logout();
    }
}

/**
 * Add dropdown styles
 */
function addDropdownStyles() {
    const style = document.createElement('style');
    style.id = 'dropdownStyles';
    style.textContent = `
        .user-dropdown {
            position: absolute;
            top: 100%;
            right: 0;
            margin-top: 0.5rem;
            background: rgba(26, 26, 26, 0.98);
            border: 1px solid rgba(212, 175, 55, 0.3);
            border-radius: 12px;
            min-width: 220px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(20px);
            z-index: 1000;
        }

        .dropdown-header {
            padding: 1rem;
        }

        .user-info {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
        }

        .user-name {
            color: var(--color-text);
            font-weight: 600;
            font-size: 0.9rem;
        }

        .user-role {
            color: var(--color-primary);
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .dropdown-divider {
            height: 1px;
            background: rgba(255, 255, 255, 0.1);
            margin: 0.5rem 0;
        }

        .dropdown-item {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem 1rem;
            color: var(--color-text-secondary);
            text-decoration: none;
            font-size: 0.9rem;
            transition: all 0.2s ease;
        }

        .dropdown-item:hover {
            background: rgba(212, 175, 55, 0.1);
            color: var(--color-primary);
        }

        .dropdown-item svg {
            width: 16px;
            height: 16px;
        }

        #userMenu {
            position: relative;
            display: flex;
            align-items: center;
        }
    `;
    document.head.appendChild(style);
}

/**
 * Check guest mode restrictions before checkout
 */
function checkGuestCheckout() {
    if (GuestManager.isGuestMode()) {
        const canBuy = GuestManager.checkAccess('buyTickets');
        if (!canBuy) {
            return false;
        }
    }
    return true;
}

// Export for use in other files
if (typeof window !== 'undefined') {
    window.renderUserMenu = renderUserMenu;
    window.toggleUserDropdown = toggleUserDropdown;
    window.goToDashboard = goToDashboard;
    window.viewMyTickets = viewMyTickets;
    window.handleLogout = handleLogout;
    window.checkGuestCheckout = checkGuestCheckout;
}
