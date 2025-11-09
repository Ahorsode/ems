/**
 * Guest Mode Manager
 * Handles guest sessions for public users and organizers
 */

const GuestManager = {
    /**
     * Check if user is in guest mode
     */
    isGuestMode() {
        return localStorage.getItem('guestMode') === 'true';
    },

    /**
     * Get guest type (public/organizer)
     */
    getGuestType() {
        return localStorage.getItem('guestType') || 'public';
    },

    /**
     * Get guest session start time
     */
    getStartTime() {
        return localStorage.getItem('guestStartTime');
    },

    /**
     * Get guest session end time
     */
    getEndTime() {
        return localStorage.getItem('guestEndTime');
    },

    /**
     * Get guest session data
     */
    getSession() {
        const sessionData = localStorage.getItem('guestSession');
        return sessionData ? JSON.parse(sessionData) : null;
    },

    /**
     * Get session token
     */
    getSessionToken() {
        return localStorage.getItem('guestSessionToken');
    },

    /**
     * Set guest mode
     */
    setGuestMode(type = 'public') {
        localStorage.setItem('guestMode', 'true');
        localStorage.setItem('guestType', type);
        localStorage.setItem('guestStartTime', new Date().toISOString());
        
        // For organizer guests, set event creation limit
        if (type === 'organizer') {
            localStorage.setItem('guestEventId', null);
            localStorage.setItem('guestEventCreated', 'false');
        }
    },

    /**
     * Clear guest mode
     */
    clearGuestMode() {
        localStorage.removeItem('guestMode');
        localStorage.removeItem('guestType');
        localStorage.removeItem('guestStartTime');
        localStorage.removeItem('guestEventId');
        localStorage.removeItem('guestEventCreated');
        localStorage.removeItem('guestEventEnded');
    },

    /**
     * Check if guest session is valid
     */
    isSessionValid() {
        if (!this.isGuestMode()) return false;

        const type = this.getGuestType();
        
        // Public guest: Can browse and buy tickets (no expiry)
        if (type === 'public') {
            return true;
        }

        // Organizer guest: Check if session has expired
        if (type === 'organizer') {
            const endTime = this.getEndTime();
            if (!endTime) return false;
            
            const now = new Date();
            const sessionEnd = new Date(endTime);
            
            // Check if session expired
            if (now > sessionEnd) {
                localStorage.setItem('guestEventEnded', 'true');
                return false;
            }
            
            return true;
        }

        return false;
    },

    /**
     * Get guest limitations
     */
    getLimitations() {
        const type = this.getGuestType();

        if (type === 'public') {
            return {
                canBrowseEvents: true,
                canBuyTickets: true,
                canCreateEvents: false,
                canManageEvents: false,
                canAccessAnalytics: false,
                message: 'Guest Mode: You can browse and buy tickets. Sign up for full features!'
            };
        }

        if (type === 'organizer') {
            const eventCreated = localStorage.getItem('guestEventCreated') === 'true';
            const eventEnded = localStorage.getItem('guestEventEnded') === 'true';

            return {
                canBrowseEvents: true,
                canBuyTickets: false,
                canCreateEvents: !eventCreated && !eventEnded,
                canManageEvents: eventCreated && !eventEnded,
                canAccessAnalytics: eventCreated && !eventEnded,
                message: eventEnded 
                    ? 'Guest session ended. Sign up to create more events!'
                    : eventCreated
                    ? 'Guest Mode: Managing your event. Session ends when event concludes.'
                    : 'Guest Mode: Create one event to try our platform!'
            };
        }

        return {};
    },

    /**
     * Mark organizer event as created
     */
    setEventCreated(eventId) {
        localStorage.setItem('guestEventId', eventId);
        localStorage.setItem('guestEventCreated', 'true');
    },

    /**
     * Mark organizer event as ended
     */
    setEventEnded() {
        localStorage.setItem('guestEventEnded', 'true');
    },

    /**
     * Get guest event ID (for organizer)
     */
    getEventId() {
        return localStorage.getItem('guestEventId');
    },

    /**
     * Show guest mode banner
     */
    showBanner() {
        if (!this.isGuestMode()) return;

        const limitations = this.getLimitations();
        const type = this.getGuestType();
        
        // For organizer guests, show time remaining
        let timeInfo = '';
        if (type === 'organizer') {
            const endTime = this.getEndTime();
            if (endTime) {
                const now = new Date();
                const end = new Date(endTime);
                const remaining = Math.max(0, end - now);
                const hours = Math.floor(remaining / (1000 * 60 * 60));
                const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                
                if (hours > 0) {
                    timeInfo = ` ⏰ ${hours}h ${minutes}m remaining`;
                } else if (minutes > 0) {
                    timeInfo = ` ⏰ ${minutes}m remaining`;
                } else {
                    timeInfo = ' ⏰ Session expired';
                }
            }
        }

        const banner = document.createElement('div');
        banner.id = 'guestBanner';
        banner.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
            color: var(--color-bg);
            padding: 0.75rem 2rem;
            text-align: center;
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 0.9rem;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        `;

        banner.innerHTML = `
            <span>👤 ${limitations.message}${timeInfo}</span>
            <div style="display: flex; gap: 1rem;">
                <a href="/frontend/public/register.html" style="color: var(--color-bg); text-decoration: underline;">Sign Up</a>
                <a href="/frontend/public/login.html" style="color: var(--color-bg); text-decoration: underline;">Login</a>
                <button onclick="GuestManager.dismissBanner()" style="background: rgba(0,0,0,0.2); border: none; color: var(--color-bg); padding: 0.25rem 0.75rem; border-radius: 6px; cursor: pointer;">✕</button>
            </div>
        `;

        document.body.prepend(banner);

        // Adjust body padding to account for banner
        document.body.style.paddingTop = '60px';
        
        // Update timer every minute for organizer guests
        if (type === 'organizer') {
            setInterval(() => {
                if (this.isGuestMode() && !this.isSessionValid()) {
                    // Session expired, show upgrade prompt
                    this.promptUpgrade('Your guest session has expired. Sign up to create more events!');
                }
            }, 60000); // Check every minute
        }
    },

    /**
     * Dismiss banner temporarily
     */
    dismissBanner() {
        const banner = document.getElementById('guestBanner');
        if (banner) {
            banner.remove();
            document.body.style.paddingTop = '0';
        }
    },

    /**
     * Prompt to upgrade to full account
     */
    promptUpgrade(message = 'Sign up for full access to all features!') {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;

        modal.innerHTML = `
            <div style="background: var(--color-bg-secondary); border: 1px solid var(--color-primary); border-radius: 24px; padding: 3rem; max-width: 500px; text-align: center;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🎉</div>
                <h2 style="color: var(--color-text); font-size: 1.75rem; margin-bottom: 1rem;">Upgrade Your Account</h2>
                <p style="color: var(--color-text-secondary); margin-bottom: 2rem;">${message}</p>
                <div style="display: flex; gap: 1rem;">
                    <a href="/frontend/public/register.html" class="btn-primary" style="flex: 1; text-decoration: none; text-align: center;">Sign Up</a>
                    <button onclick="this.closest('div[style*=fixed]').remove()" class="btn-secondary" style="flex: 1;">Maybe Later</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    },

    /**
     * Check and enforce limitations
     */
    checkAccess(action) {
        if (!this.isGuestMode()) return true;

        const limitations = this.getLimitations();

        switch (action) {
            case 'browseEvents':
                return limitations.canBrowseEvents;
            case 'buyTickets':
                if (!limitations.canBuyTickets) {
                    this.promptUpgrade('Sign up to purchase tickets!');
                    return false;
                }
                return true;
            case 'createEvents':
                if (!limitations.canCreateEvents) {
                    this.promptUpgrade('Sign up to create unlimited events!');
                    return false;
                }
                return true;
            case 'manageEvents':
                if (!limitations.canManageEvents) {
                    this.promptUpgrade('Your guest session has ended. Sign up to continue!');
                    return false;
                }
                return true;
            case 'accessAnalytics':
                if (!limitations.canAccessAnalytics) {
                    this.promptUpgrade('Sign up for full analytics access!');
                    return false;
                }
                return true;
            default:
                return true;
        }
    },

    /**
     * Get session info for display
     */
    getSessionInfo() {
        if (!this.isGuestMode()) return null;

        const type = this.getGuestType();
        const startTime = new Date(this.getStartTime());
        const limitations = this.getLimitations();

        return {
            type,
            startTime,
            duration: Math.floor((new Date() - startTime) / 1000 / 60), // minutes
            limitations,
            isValid: this.isSessionValid()
        };
    }
};

// Auto-show banner on page load if in guest mode
document.addEventListener('DOMContentLoaded', () => {
    if (GuestManager.isGuestMode() && GuestManager.isSessionValid()) {
        GuestManager.showBanner();
    }
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GuestManager };
}
