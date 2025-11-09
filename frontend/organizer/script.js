// script.js
document.addEventListener('DOMContentLoaded', function() {
    // Navigation active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Notification button
    const notificationBtn = document.querySelector('.notification-btn');
    notificationBtn.addEventListener('click', function() {
        alert('You have 3 new notifications:\n\n1. Event reminder: Annual Charity Gala in 12 days\n2. New guest RSVP for Executive Summit\n3. Vendor confirmation received');
    });

    // Create Event Button
    const createEventBtn = document.querySelector('.btn-primary');
    createEventBtn.addEventListener('click', function() {
        showCreateEventModal();
    });

    // Manage Event Buttons
    const manageEventBtns = document.querySelectorAll('.btn-secondary');
    manageEventBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const eventCard = this.closest('.event-card');
            const eventTitle = eventCard.querySelector('.event-title').textContent;
            alert(`Managing: ${eventTitle}\n\nFeatures:\n• Edit event details\n• Manage guest list\n• View analytics\n• Send invitations\n• Track RSVPs`);
        });
    });

    // Quick Action Cards
    const actionCards = document.querySelectorAll('.action-card');
    actionCards.forEach((card, index) => {
        card.addEventListener('click', function() {
            const actions = [
                'Create Event: Set up a new luxury event with all the details',
                'Add Guest: Invite new attendees to your events',
                'Upload Assets: Add photos, videos, and documents',
                'Check Tasks: View and manage your pending tasks'
            ];
            alert(actions[index]);
        });
    });

    // Calendar navigation
    const prevMonth = document.querySelectorAll('.nav-arrow')[0];
    const nextMonth = document.querySelectorAll('.nav-arrow')[1];
    
    prevMonth.addEventListener('click', function() {
        document.querySelector('.calendar-header .section-title').textContent = 'September 2025';
    });
    
    nextMonth.addEventListener('click', function() {
        document.querySelector('.calendar-header .section-title').textContent = 'November 2025';
    });

    // Calendar day click
    const calendarDays = document.querySelectorAll('.calendar-day:not(.inactive)');
    calendarDays.forEach(day => {
        day.addEventListener('click', function() {
            if (this.classList.contains('event-day')) {
                alert(`Events on this day:\n\n• ${this.textContent === '15' ? 'Annual Charity Gala 2025' : 'Executive Summit 2025'}\n\nClick to view details and manage`);
            }
        });
    });

    // Smooth animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.stat-card, .event-card, .action-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Modal function for create event
    function showCreateEventModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <h2 style="margin-bottom: 1.5rem; color: var(--color-gold);">Create New Event</h2>
                <p style="color: var(--color-grey); margin-bottom: 1.5rem;">Fill in the details to create your luxury event</p>
                <button onclick="this.parentElement.parentElement.remove()" style="background: var(--color-gold); color: var(--color-black); border: none; padding: 0.75rem 2rem; border-radius: 8px; cursor: pointer; font-weight: 600;">Close</button>
            </div>
        `;
        modal.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;';
        modal.querySelector('.modal-content').style.cssText = 'background: var(--color-charcoal); padding: 2rem; border-radius: 16px; border: 1px solid var(--color-border); max-width: 500px;';
        document.body.appendChild(modal);
        
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }
});
