// script3.js - Enhanced Admin Dashboard with CRUD and Analytics
// Mock Database with more comprehensive data
let eventsDB = [
    {id: 1, name: 'Annual Charity Gala 2025', category: 'gala', date: '2025-10-15', time: '19:00', location: 'Grand Ballroom', price: 250, capacity: 320, available: 87, status: 'active', description: 'Elegant charity event with premium dining and entertainment', image: 'https://images.unsplash.com/photo-1519167758481-83f29da8ee31?w=600&h=400&fit=crop'},
    {id: 2, name: 'Executive Summit 2025', category: 'corporate', date: '2025-10-22', time: '09:00', location: 'Conference Center', price: 150, capacity: 150, available: 75, status: 'active', description: 'Business networking and leadership conference', image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&h=400&fit=crop'},
    {id: 3, name: 'Royal Wedding Celebration', category: 'wedding', date: '2025-11-12', time: '16:00', location: 'Private Estate', price: 500, capacity: 500, available: 120, status: 'active', description: 'Luxury wedding celebration with exclusive venue', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop'},
    {id: 4, name: 'Tech Innovation Conference', category: 'conference', date: '2025-11-18', time: '08:00', location: 'Convention Hall', price: 95, capacity: 800, available: 320, status: 'pending', description: 'Technology and innovation showcase', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop'},
    {id: 5, name: 'New Year Gala Night', category: 'gala', date: '2025-12-31', time: '21:00', location: 'Skyline Rooftop', price: 450, capacity: 400, available: 82, status: 'active', description: 'Exclusive New Year celebration with premium entertainment', image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop'},
];

let usersDB = [
    {id: 1, name: 'John Smith', email: 'john@example.com', role: 'organizer', joined: '2025-01-15', events: 5, status: 'active', phone: '+1-555-0123', totalSpent: 1250},
    {id: 2, name: 'Sarah Johnson', email: 'sarah@example.com', role: 'buyer', joined: '2025-02-20', events: 12, status: 'active', phone: '+1-555-0124', totalSpent: 2100},
    {id: 3, name: 'Michael Brown', email: 'michael@example.com', role: 'organizer', joined: '2025-03-10', events: 3, status: 'active', phone: '+1-555-0125', totalSpent: 800},
    {id: 4, name: 'Emma Wilson', email: 'emma@example.com', role: 'buyer', joined: '2025-04-05', events: 8, status: 'inactive', phone: '+1-555-0126', totalSpent: 1500},
    {id: 5, name: 'David Lee', email: 'david@example.com', role: 'admin', joined: '2025-01-01', events: 0, status: 'active', phone: '+1-555-0127', totalSpent: 0},
];

let bookingsDB = [
    {id: 'BK001', event: 'Charity Gala 2025', customer: 'John Smith', tickets: 2, amount: 500, date: '2025-09-28', status: 'confirmed', paymentMethod: 'Credit Card'},
    {id: 'BK002', event: 'Executive Summit', customer: 'Sarah Johnson', tickets: 1, amount: 150, date: '2025-09-29', status: 'confirmed', paymentMethod: 'PayPal'},
    {id: 'BK003', event: 'Royal Wedding', customer: 'Emma Wilson', tickets: 4, amount: 2000, date: '2025-09-30', status: 'pending', paymentMethod: 'Crypto'},
    {id: 'BK004', event: 'Tech Conference', customer: 'Michael Brown', tickets: 3, amount: 285, date: '2025-10-01', status: 'confirmed', paymentMethod: 'Credit Card'},
    {id: 'BK005', event: 'New Year Gala', customer: 'Sarah Johnson', tickets: 2, amount: 900, date: '2025-10-02', status: 'confirmed', paymentMethod: 'PayPal'},
];

let paymentsDB = [
    {id: 'PAY001', customer: 'John Smith', event: 'Charity Gala', amount: 500, method: 'Credit Card', date: '2025-09-28', status: 'completed', transactionId: 'TXN_001'},
    {id: 'PAY002', customer: 'Sarah Johnson', event: 'Executive Summit', amount: 150, method: 'PayPal', date: '2025-09-29', status: 'completed', transactionId: 'TXN_002'},
    {id: 'PAY003', customer: 'Emma Wilson', event: 'Royal Wedding', amount: 2000, method: 'Crypto', date: '2025-09-30', status: 'pending', transactionId: 'TXN_003'},
    {id: 'PAY004', customer: 'Michael Brown', event: 'Tech Conference', amount: 285, method: 'Credit Card', date: '2025-10-01', status: 'completed', transactionId: 'TXN_004'},
    {id: 'PAY005', customer: 'Sarah Johnson', event: 'New Year Gala', amount: 900, method: 'PayPal', date: '2025-10-02', status: 'completed', transactionId: 'TXN_005'},
];

// Analytics Data
let analyticsData = {
    revenue: {
        total: 1200000,
        monthly: [85000, 92000, 78000, 105000, 98000, 112000, 125000, 118000, 135000, 142000, 158000, 165000],
        growth: 28.7
    },
    users: {
        total: 12847,
        monthly: [1200, 1350, 1180, 1450, 1620, 1780, 1950, 2100, 2250, 2400, 2580, 2750],
        growth: 22.5
    },
    events: {
        total: 156,
        monthly: [12, 15, 18, 14, 16, 20, 22, 19, 25, 28, 30, 32],
        growth: 15.3
    },
    bookings: {
        total: 8456,
        monthly: [650, 720, 680, 780, 850, 920, 980, 1050, 1120, 1180, 1250, 1320],
        growth: 18.2
    }
};

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', function() {
    renderEventsTable();
    renderUsersTable();
    renderBookingsTable();
    renderPaymentsTable();
    updateAnalytics();
    updateStats();
});

// Navigation Functions
function showSection(sectionName) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    document.getElementById(sectionName + '-section').style.display = 'block';
    
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.nav-item').classList.add('active');
    
    // Update analytics when switching to analytics section
    if (sectionName === 'analytics') {
        updateAnalytics();
    }
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    // Reset form if it's an add modal
    if (modalId.includes('add')) {
        document.querySelector(`#${modalId} form`).reset();
    }
}

// Enhanced Table Rendering
function renderEventsTable() {
    const tbody = document.getElementById('eventsTableBody');
    tbody.innerHTML = eventsDB.map(event => `
        <tr>
            <td>#${event.id}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <img src="${event.image}" alt="${event.name}" style="width: 40px; height: 40px; border-radius: 8px; object-fit: cover;">
                    <div>
                        <div style="font-weight: 600;">${event.name}</div>
                        <div style="font-size: 0.8rem; color: var(--text-secondary);">${event.description}</div>
                    </div>
                </div>
            </td>
            <td><span style="text-transform: capitalize; padding: 0.25rem 0.5rem; background: rgba(212, 175, 55, 0.2); border-radius: 6px; font-size: 0.8rem;">${event.category}</span></td>
            <td>${formatDate(event.date)} ${event.time}</td>
            <td>${event.location}</td>
            <td>$${event.price}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span>${event.available}/${event.capacity}</span>
                    <div style="width: 60px; height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px;">
                        <div style="width: ${(event.available/event.capacity)*100}%; height: 100%; background: var(--primary); border-radius: 2px;"></div>
                    </div>
                </div>
            </td>
            <td><span class="status-badge status-${event.status}">${event.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon" onclick="editEvent(${event.id})" title="Edit">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="btn-icon" onclick="viewEvent(${event.id})" title="View">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                    <button class="btn-icon delete" onclick="deleteEvent(${event.id})" title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = usersDB.map(user => `
        <tr>
            <td>#${user.id}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); display: flex; align-items: center; justify-content: center; color: var(--bg-dark); font-weight: 700;">
                        ${user.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                        <div style="font-weight: 600;">${user.name}</div>
                        <div style="font-size: 0.8rem; color: var(--text-secondary);">${user.phone}</div>
                    </div>
                </div>
            </td>
            <td>${user.email}</td>
            <td><span style="text-transform: capitalize; padding: 0.25rem 0.5rem; background: rgba(212, 175, 55, 0.2); border-radius: 6px; font-size: 0.8rem;">${user.role}</span></td>
            <td>${formatDate(user.joined)}</td>
            <td>${user.events}</td>
            <td><span class="status-badge status-${user.status}">${user.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon" onclick="editUser(${user.id})" title="Edit">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="btn-icon" onclick="viewUser(${user.id})" title="View">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                    <button class="btn-icon delete" onclick="deleteUser(${user.id})" title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderBookingsTable() {
    const tbody = document.getElementById('bookingsTableBody');
    tbody.innerHTML = bookingsDB.map(booking => `
        <tr>
            <td><span style="font-family: monospace; font-weight: 600;">${booking.id}</span></td>
            <td>${booking.event}</td>
            <td>${booking.customer}</td>
            <td>${booking.tickets}</td>
            <td>$${booking.amount}</td>
            <td>${formatDate(booking.date)}</td>
            <td><span class="status-badge status-${booking.status === 'confirmed' ? 'active' : 'pending'}">${booking.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon" onclick="viewBooking('${booking.id}')" title="View">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                    <button class="btn-icon" onclick="cancelBooking('${booking.id}')" title="Cancel">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderPaymentsTable() {
    const tbody = document.getElementById('paymentsTableBody');
    tbody.innerHTML = paymentsDB.map(payment => `
        <tr>
            <td><span style="font-family: monospace; font-weight: 600;">${payment.id}</span></td>
            <td>${payment.customer}</td>
            <td>${payment.event}</td>
            <td>$${payment.amount}</td>
            <td><span style="text-transform: capitalize; padding: 0.25rem 0.5rem; background: rgba(212, 175, 55, 0.2); border-radius: 6px; font-size: 0.8rem;">${payment.method}</span></td>
            <td>${formatDate(payment.date)}</td>
            <td><span class="status-badge status-${payment.status === 'completed' ? 'active' : 'pending'}">${payment.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon" onclick="viewPayment('${payment.id}')" title="View">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                    <button class="btn-icon" onclick="downloadReceipt('${payment.id}')" title="Download">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Enhanced CRUD Operations - Events
function addEvent(e) {
    e.preventDefault();
    const newEvent = {
        id: Math.max(...eventsDB.map(e => e.id)) + 1,
        name: document.getElementById('eventName').value,
        category: document.getElementById('eventCategory').value,
        date: document.getElementById('eventDate').value,
        time: document.getElementById('eventTime').value,
        location: document.getElementById('eventLocation').value,
        price: parseInt(document.getElementById('eventPrice').value),
        capacity: parseInt(document.getElementById('eventCapacity').value),
        available: parseInt(document.getElementById('eventAvailable').value),
        status: 'active',
        description: document.getElementById('eventDescription').value || 'No description provided',
        image: document.getElementById('eventImage').value || 'https://images.unsplash.com/photo-1519167758481-83f29da8ee31?w=600&h=400&fit=crop'
    };
    
    eventsDB.push(newEvent);
    renderEventsTable();
    updateStats();
    closeModal('addEventModal');
    showNotification('✓ Event created successfully!', 'success');
    e.target.reset();
}

function editEvent(id) {
    const event = eventsDB.find(e => e.id === id);
    if (event) {
        document.getElementById('eventName').value = event.name;
        document.getElementById('eventCategory').value = event.category;
        document.getElementById('eventDate').value = event.date;
        document.getElementById('eventTime').value = event.time;
        document.getElementById('eventLocation').value = event.location;
        document.getElementById('eventPrice').value = event.price;
        document.getElementById('eventCapacity').value = event.capacity;
        document.getElementById('eventAvailable').value = event.available;
        document.getElementById('eventDescription').value = event.description;
        document.getElementById('eventImage').value = event.image;
        openModal('addEventModal');
        
        // Change modal title to indicate editing
        document.querySelector('#addEventModal .modal-title').textContent = 'Edit Event';
    }
}

function viewEvent(id) {
    const event = eventsDB.find(e => e.id === id);
    if (event) {
        const modal = createDetailModal('Event Details', `
            <div style="display: grid; gap: 1rem;">
                <div style="display: flex; gap: 1rem; align-items: start;">
                    <img src="${event.image}" alt="${event.name}" style="width: 120px; height: 80px; border-radius: 8px; object-fit: cover;">
                    <div style="flex: 1;">
                        <h3 style="margin-bottom: 0.5rem;">${event.name}</h3>
                        <p style="color: var(--text-secondary); margin-bottom: 1rem;">${event.description}</p>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                    <div><strong>Category:</strong> ${event.category}</div>
                    <div><strong>Date:</strong> ${formatDate(event.date)}</div>
                    <div><strong>Time:</strong> ${event.time}</div>
                    <div><strong>Location:</strong> ${event.location}</div>
                    <div><strong>Price:</strong> $${event.price}</div>
                    <div><strong>Capacity:</strong> ${event.capacity}</div>
                    <div><strong>Available:</strong> ${event.available}</div>
                    <div><strong>Status:</strong> <span class="status-badge status-${event.status}">${event.status}</span></div>
                </div>
            </div>
        `);
        document.body.appendChild(modal);
    }
}

function deleteEvent(id) {
    if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
        eventsDB = eventsDB.filter(e => e.id !== id);
        renderEventsTable();
        updateStats();
        showNotification('✓ Event deleted successfully!', 'success');
    }
}

// Enhanced CRUD Operations - Users
function addUser(e) {
    e.preventDefault();
    const newUser = {
        id: Math.max(...usersDB.map(u => u.id)) + 1,
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value,
        phone: document.getElementById('userPhone').value || 'Not provided',
        joined: new Date().toISOString().split('T')[0],
        events: 0,
        status: 'active',
        totalSpent: 0
    };
    
    usersDB.push(newUser);
    renderUsersTable();
    updateStats();
    closeModal('addUserModal');
    showNotification('✓ User created successfully!', 'success');
    e.target.reset();
}

function editUser(id) {
    const user = usersDB.find(u => u.id === id);
    if (user) {
        document.getElementById('userName').value = user.name;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userPhone').value = user.phone;
        openModal('addUserModal');
        
        // Change modal title to indicate editing
        document.querySelector('#addUserModal .modal-title').textContent = 'Edit User';
    }
}

function viewUser(id) {
    const user = usersDB.find(u => u.id === id);
    if (user) {
        const modal = createDetailModal('User Details', `
            <div style="display: grid; gap: 1rem;">
                <div style="display: flex; gap: 1rem; align-items: center;">
                    <div style="width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); display: flex; align-items: center; justify-content: center; color: var(--bg-dark); font-weight: 700; font-size: 1.5rem;">
                        ${user.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div style="flex: 1;">
                        <h3 style="margin-bottom: 0.5rem;">${user.name}</h3>
                        <p style="color: var(--text-secondary);">${user.email}</p>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                    <div><strong>Role:</strong> ${user.role}</div>
                    <div><strong>Phone:</strong> ${user.phone}</div>
                    <div><strong>Joined:</strong> ${formatDate(user.joined)}</div>
                    <div><strong>Events:</strong> ${user.events}</div>
                    <div><strong>Total Spent:</strong> $${user.totalSpent}</div>
                    <div><strong>Status:</strong> <span class="status-badge status-${user.status}">${user.status}</span></div>
                </div>
            </div>
        `);
        document.body.appendChild(modal);
    }
}

function deleteUser(id) {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        usersDB = usersDB.filter(u => u.id !== id);
        renderUsersTable();
        updateStats();
        showNotification('✓ User deleted successfully!', 'success');
    }
}

// Enhanced Analytics Functions
function updateAnalytics() {
    const analyticsSection = document.getElementById('analytics-section');
    if (!analyticsSection) return;
    
    // Update analytics overview cards
    const overviewCards = analyticsSection.querySelector('.analytics-overview');
    if (overviewCards) {
        overviewCards.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                    </svg>
                </div>
                <div class="analytics-value">$${(analyticsData.revenue.total / 1000000).toFixed(1)}M</div>
                <div class="analytics-label">Total Revenue</div>
            </div>
            <div class="analytics-card">
                <div class="analytics-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                    </svg>
                </div>
                <div class="analytics-value">${analyticsData.users.total.toLocaleString()}</div>
                <div class="analytics-label">Total Users</div>
            </div>
            <div class="analytics-card">
                <div class="analytics-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                        <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                    </svg>
                </div>
                <div class="analytics-value">${analyticsData.events.total}</div>
                <div class="analytics-label">Total Events</div>
            </div>
            <div class="analytics-card">
                <div class="analytics-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                    </svg>
                </div>
                <div class="analytics-value">${analyticsData.bookings.total.toLocaleString()}</div>
                <div class="analytics-label">Total Bookings</div>
            </div>
        `;
    }
}

function updateStats() {
    // Update dashboard stats
    const statsCards = document.querySelectorAll('.stat-card');
    if (statsCards.length >= 2) {
        // Revenue
        statsCards[0].querySelector('.stat-value').textContent = `$${(analyticsData.revenue.total / 1000000).toFixed(1)}M`;
        statsCards[0].querySelector('.stat-trend').innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
            </svg>
            +${analyticsData.revenue.growth}%
        `;
        
        // Bookings
        statsCards[1].querySelector('.stat-value').textContent = analyticsData.bookings.total.toLocaleString();
        statsCards[1].querySelector('.stat-trend').innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
            </svg>
            +${analyticsData.bookings.growth}%
        `;
    }
}

// Database Management Functions
function backupDatabase() {
    const data = {
        events: eventsDB,
        users: usersDB,
        bookings: bookingsDB,
        payments: paymentsDB,
        analytics: analyticsData,
        timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prestige-events-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showNotification('✓ Database backup created successfully!', 'success');
}

function restoreDatabase() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.events && data.users && data.bookings && data.payments) {
                        eventsDB = data.events;
                        usersDB = data.users;
                        bookingsDB = data.bookings;
                        paymentsDB = data.payments;
                        if (data.analytics) analyticsData = data.analytics;
                        
                        renderEventsTable();
                        renderUsersTable();
                        renderBookingsTable();
                        renderPaymentsTable();
                        updateAnalytics();
                        updateStats();
                        
                        showNotification('✓ Database restored successfully!', 'success');
                    } else {
                        showNotification('❌ Invalid backup file format!', 'error');
                    }
                } catch (error) {
                    showNotification('❌ Error reading backup file!', 'error');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// Enhanced Export Functions
function exportData() {
    const data = {
        events: eventsDB,
        users: usersDB,
        bookings: bookingsDB,
        payments: paymentsDB,
        analytics: analyticsData,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'prestige-events-data-export.json';
    link.click();
    
    showNotification('✓ Data exported successfully!', 'success');
}

function exportToCSV(tableType) {
    let data, filename;
    
    switch(tableType) {
        case 'events':
            data = eventsDB;
            filename = 'events.csv';
            break;
        case 'users':
            data = usersDB;
            filename = 'users.csv';
            break;
        case 'bookings':
            data = bookingsDB;
            filename = 'bookings.csv';
            break;
        case 'payments':
            data = paymentsDB;
            filename = 'payments.csv';
            break;
        default:
            return;
    }
    
    if (data.length === 0) {
        showNotification('❌ No data to export!', 'error');
        return;
    }
    
    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    
    showNotification(`✓ ${tableType} exported to CSV successfully!`, 'success');
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function createDetailModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay active';
    modal.innerHTML = `
        <div class="modal">
            <div class="modal-header">
                <h3 class="modal-title">${title}</h3>
                <button class="close-modal" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div style="padding: 1rem 0;">
                ${content}
            </div>
        </div>
    `;
    return modal;
}

// Enhanced Notification System
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    const colors = {
        success: 'linear-gradient(135deg, var(--success), #059669)',
        error: 'linear-gradient(135deg, var(--danger), #dc2626)',
        warning: 'linear-gradient(135deg, var(--warning), #d97706)',
        info: 'linear-gradient(135deg, var(--info), #2563eb)'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${colors[type] || colors.success};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        font-weight: 600;
        z-index: 3000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        max-width: 400px;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Tab Management
function showTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    event.target.classList.add('active');
    document.getElementById(tabName + '-tab').classList.add('active');
}

// Booking and Payment Operations
function viewBooking(id) {
    const booking = bookingsDB.find(b => b.id === id);
    if (booking) {
        const modal = createDetailModal('Booking Details', `
            <div style="display: grid; gap: 1rem;">
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                    <div><strong>Booking ID:</strong> ${booking.id}</div>
                    <div><strong>Event:</strong> ${booking.event}</div>
                    <div><strong>Customer:</strong> ${booking.customer}</div>
                    <div><strong>Tickets:</strong> ${booking.tickets}</div>
                    <div><strong>Amount:</strong> $${booking.amount}</div>
                    <div><strong>Date:</strong> ${formatDate(booking.date)}</div>
                    <div><strong>Payment Method:</strong> ${booking.paymentMethod}</div>
                    <div><strong>Status:</strong> <span class="status-badge status-${booking.status === 'confirmed' ? 'active' : 'pending'}">${booking.status}</span></div>
                </div>
            </div>
        `);
        document.body.appendChild(modal);
    }
}

function cancelBooking(id) {
    if (confirm('Are you sure you want to cancel this booking?')) {
        const booking = bookingsDB.find(b => b.id === id);
        if (booking) {
            booking.status = 'cancelled';
            renderBookingsTable();
            showNotification('✓ Booking cancelled successfully!', 'success');
        }
    }
}

function viewPayment(id) {
    const payment = paymentsDB.find(p => p.id === id);
    if (payment) {
        const modal = createDetailModal('Payment Details', `
            <div style="display: grid; gap: 1rem;">
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                    <div><strong>Payment ID:</strong> ${payment.id}</div>
                    <div><strong>Transaction ID:</strong> ${payment.transactionId}</div>
                    <div><strong>Customer:</strong> ${payment.customer}</div>
                    <div><strong>Event:</strong> ${payment.event}</div>
                    <div><strong>Amount:</strong> $${payment.amount}</div>
                    <div><strong>Method:</strong> ${payment.method}</div>
                    <div><strong>Date:</strong> ${formatDate(payment.date)}</div>
                    <div><strong>Status:</strong> <span class="status-badge status-${payment.status === 'completed' ? 'active' : 'pending'}">${payment.status}</span></div>
                </div>
            </div>
        `);
        document.body.appendChild(modal);
    }
}

function downloadReceipt(id) {
    const payment = paymentsDB.find(p => p.id === id);
    if (payment) {
        const receiptContent = `
            PRESTIGE EVENTS - RECEIPT
            =========================
            
            Payment ID: ${payment.id}
            Transaction ID: ${payment.transactionId}
            Date: ${formatDate(payment.date)}
            
            Customer: ${payment.customer}
            Event: ${payment.event}
            Amount: $${payment.amount}
            Payment Method: ${payment.method}
            Status: ${payment.status}
            
            Thank you for your business!
        `;
        
        const blob = new Blob([receiptContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `receipt-${payment.id}.txt`;
        link.click();
        
        showNotification('📥 Receipt downloaded successfully!', 'success');
    }
}

// Animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Close modals on outside click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
        }
    });
});
