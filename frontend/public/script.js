/**
 * Prestige Events - Public View Script
 * Connects to PHP backend via API
 */

// Utility functions
const Utils = {
  escapeHtml: function(unsafe) {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  },
  
  formatDate: function(date, time) {
    try {
      const dateObj = new Date(`${date}T${time}`);
      return new Intl.DateTimeFormat('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(dateObj);
    } catch (e) {
      console.error('Date formatting error:', e);
      return `${date} ${time}`;
    }
  },

  showNotification: function(message, type = 'info') {
    // Implementation remains the same
  }
};

// Global state
let cart = [];
let currentFilter = 'all';
let allEvents = [];

// Initialize cart from localStorage if available
try {
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
} catch (e) {
  console.error('Failed to load cart from localStorage:', e);
  cart = [];
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async function () {
  await loadFeaturedEvent();
  await loadEvents();
  updateCartCount();
  setupEventListeners();
});

/**
 * Load featured event from API
 */
async function loadFeaturedEvent() {
  const featuredContainer = document.getElementById('featuredEventCard');
  
  if (!featuredContainer) return;
  
  try {
    // Fetch first approved event as featured
    const response = await EventsAPI.getEvents({ status: 'approved', page_size: 1 });
    const events = response.events || [];
    
    if (events.length === 0) {
      featuredContainer.innerHTML = '<p style="text-align: center; padding: 2rem;">No featured events available</p>';
      return;
    }
    
    const event = events[0];
    const formattedDate = Utils.formatDate(event.event_date, event.event_time);
    const category = event.cultural_tags && event.cultural_tags.length > 0 
      ? event.cultural_tags[0] 
      : 'Event';
    const image = event.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop';
    
    featuredContainer.innerHTML = `
      <div class="event-card">
        <div class="event-image">
          <img src="${image}" alt="${event.title}">
          <span class="event-badge">Featured</span>
          <span class="event-category">${category}</span>
        </div>
        <div class="event-content">
          <h3 class="event-title">${event.title}</h3>
          <div class="event-date">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            ${formattedDate}
          </div>
          <div class="event-location">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            ${event.venue}, ${event.location || 'TBA'}
          </div>
          <div class="event-stats">
            <div class="event-stat">
              <span class="event-stat-label">Capacity</span>
              <span class="event-stat-value">${event.capacity}</span>
            </div>
            <div class="event-stat">
              <span class="event-stat-label">Type</span>
              <span class="event-stat-value">${event.is_hybrid ? 'Hybrid' : 'In-Person'}</span>
            </div>
            <div class="event-stat">
              <span class="event-stat-label">Status</span>
              <span class="event-stat-value">✓ ${event.approval_status}</span>
            </div>
          </div>
          <div class="event-footer">
            <button class="btn-secondary" onclick="viewEventDetails(${event.event_id})">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              View Details
            </button>
            <button class="btn-secondary" onclick="openCommunityChat(${event.event_id})">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              Community
            </button>
            <button class="btn-primary" onclick="addToCart(${event.event_id}, '${event.title}', ${event.ticket_price || 0}, '${image}')">
              Buy Tickets
            </button>
          </div>
        </div>
      </div>
    `;
    
  } catch (error) {
    console.error('Error loading featured event:', error);
    featuredContainer.innerHTML = `
      <p style="text-align: center; padding: 2rem; color: var(--color-text-secondary);">
        Unable to load featured event
      </p>
    `;
  }
}

/**
 * Load events from API
 */
async function loadEvents() {
  const grid = document.getElementById('eventsGrid');
  
  try {
    // Show loading
    grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 4rem;"><h3>Loading events...</h3></div>';
    
    // Fetch events from API
    const response = await EventsAPI.getEvents({ status: 'approved' });
    allEvents = response.events || [];
    
    // Render events
    renderEvents();
    
  } catch (error) {
    console.error('Error loading events:', error);
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem;">
        <h3 style="color: var(--color-text-secondary);">Unable to load events</h3>
        <p style="color: var(--color-text-secondary); margin-top: 1rem;">${error.message}</p>
        <button class="btn-primary" style="margin-top: 1rem;" onclick="loadEvents()">Retry</button>
      </div>
    `;
  }
}

/**
 * Render events to the grid
 */
function renderEvents(eventsToRender = null) {
  const grid = document.getElementById('eventsGrid');
  const sourceEvents = eventsToRender !== null ? eventsToRender : allEvents;

  const displayedEvents = currentFilter === 'all' || eventsToRender !== null
    ? sourceEvents
    : sourceEvents.filter((e) => e.category_id === parseInt(currentFilter));

  if (displayedEvents.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem;">
        <h3 style="color: var(--color-text-secondary);">${eventsToRender !== null ? 'No search results found' : 'No events found'}</h3>
        <p style="color: var(--color-text-secondary); margin-top: 1rem;">Try a different filter</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = displayedEvents
    .map((event) => {
      // Format date and time
      const formattedDate = Utils.formatDate(event.event_date, event.event_time);
      
      // Get category name from cultural_tags or use default
      const category = event.cultural_tags && event.cultural_tags.length > 0 
        ? Utils.escapeHtml(event.cultural_tags[0]) 
        : 'Event';
      
      // Determine badge
      const badge = event.approval_status === 'approved' ? 'Featured' : '';
      
      // Use placeholder image if none provided
      const image = Utils.escapeHtml(event.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop');
      
      // Escape HTML in event data
      const title = Utils.escapeHtml(event.title);
      const venue = Utils.escapeHtml(event.venue);
      const location = Utils.escapeHtml(event.location || 'TBA');
      
      return `
        <div class="event-card" data-category="${event.category_id}">
          <div class="event-image">
            <img src="${image}" alt="${event.title}">
            ${badge ? `<span class="event-badge">${badge}</span>` : ''}
            <span class="event-category">${category}</span>
          </div>
          <div class="event-content">
            <h3 class="event-title">${title}</h3>
            <div class="event-date">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              ${formattedDate}
            </div>
            <div class="event-location">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              ${venue}, ${location}
            </div>
            <div class="event-stats">
              <div class="event-stat">
                <span class="event-stat-label">Capacity</span>
                <span class="event-stat-value">${event.capacity}</span>
              </div>
              <div class="event-stat">
                <span class="event-stat-label">Type</span>
                <span class="event-stat-value">${event.is_hybrid ? 'Hybrid' : 'In-Person'}</span>
              </div>
              <div class="event-stat">
                <span class="event-stat-label">Status</span>
                <span class="event-stat-value">✓ ${event.approval_status}</span>
              </div>
            </div>
            <div class="event-footer">
              <button class="btn-secondary" onclick="viewEventDetails(${event.event_id})">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                Details
              </button>
              <button class="btn-secondary" onclick="openCommunityChat(${event.event_id})">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                Community
              </button>
              <button class="btn-primary" onclick="addToCart(${event.event_id}, '${title}', ${event.ticket_price || 0}, '${image}')">
                Buy Tickets
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

/**
 * Filter events by category
 */
function filterEvents(category) {
function filterEvents(category, event) {
  currentFilter = category;

  // Update active button
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.classList.remove('active');
  });
  
  // Find and activate the clicked button
  const clickedBtn = event.target.closest('.filter-btn');
  if (clickedBtn) {
    clickedBtn.classList.add('active');
  }

  renderEvents();
}

/**
 * Search events with debouncing and error handling
 */
async function searchEvents() {
  const query = document.getElementById('searchInput').value.trim();
  const grid = document.getElementById('eventsGrid');

  // Clear previous timeout
  if (window.searchTimeout) {
    clearTimeout(window.searchTimeout);
  }

  if (!query) {
    renderEvents();
    return;
  }

  // Show loading state
  grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 4rem;"><h3>Searching...</h3></div>';

  // Debounce the search
  window.searchTimeout = setTimeout(async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout
      
      const response = await EventsAPI.searchEvents(query, { signal: controller.signal });
      clearTimeout(timeoutId);
      
      if (!response || !response.events) {
        throw new Error('Invalid response format');
      }
      
      // Render search results directly without overwriting allEvents
      const searchGrid = document.getElementById('eventsGrid');
      const searchResults = response.events || [];
      renderEvents(searchResults); // Pass search results to render function
      
    } catch (error) {
      console.error('Search error:', error);
      if (error.name === 'AbortError') {
        Utils.showNotification('Search timed out. Please try again.', 'error');
      } else {
        Utils.showNotification('Search failed. Please try again.', 'error');
      }
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 4rem;">
          <h3 style="color: var(--color-text-secondary);">Search failed</h3>
          <p style="color: var(--color-text-secondary); margin-top: 1rem;">${error.message}</p>
          <button class="btn-primary" style="margin-top: 1rem;" onclick="searchEvents()">Retry</button>
        </div>
      `;
    }
  }, 300); // Debounce for 300ms
}

/**
 * View event details
 */
async function viewEventDetails(eventId) {
  // Create and show a loading state in the modal
  const modalOverlay = createDetailModal('Loading event...', '<div class="loading-spinner"></div>');
  document.body.appendChild(modalOverlay);

  try {
    const event = await EventsAPI.getEvent(eventId);
    
    const culturalTags = event.cultural_tags ? event.cultural_tags.map(tag => `<span class="detail-tag">${Utils.escapeHtml(tag)}</span>`).join('') : 'N/A';
    const formattedDate = Utils.formatDate(event.event_date, event.event_time);
    const image = Utils.escapeHtml(event.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop');

    const modalContent = `
      <div class="detail-modal-content">
        <img src="${image}" alt="${Utils.escapeHtml(event.title)}" class="detail-modal-image">
        <div class="detail-modal-body">
          <div class="detail-tags">${culturalTags}</div>
          <p class="detail-description">${Utils.escapeHtml(event.description)}</p>
          <div class="detail-grid">
            <div><strong>📅 Date & Time</strong><p>${formattedDate}</p></div>
            <div><strong>📍 Location</strong><p>${Utils.escapeHtml(event.venue)}, ${Utils.escapeHtml(event.location)}</p></div>
            <div><strong>👥 Capacity</strong><p>${event.capacity}</p></div>
            <div><strong>🎟️ Type</strong><p>${event.is_hybrid ? 'Hybrid Event' : 'In-Person Event'}</p></div>
          </div>
        </div>
        <div class="detail-modal-footer">
            <button class="btn-secondary" onclick="openCommunityChat(${event.event_id})">Community</button>
            <button class="btn-primary" onclick="addToCart(${event.event_id}, '${Utils.escapeHtml(event.title)}', ${event.ticket_price || 0}, '${image}'); document.body.removeChild(this.closest('.modal-overlay'));">Buy Tickets</button>
        </div>
      </div>
    `;
    
    // Update modal with event details
    modalOverlay.querySelector('.modal-title').textContent = Utils.escapeHtml(event.title);
    modalOverlay.querySelector('.modal-body').innerHTML = modalContent;

  } catch (error) {
    console.error('Error loading event details:', error);
    Utils.showNotification('Unable to load event details', 'error');
    // Remove modal on error
    document.body.removeChild(modalOverlay);
  }
}

/**
 * Helper to create a detail modal
 */
function createDetailModal(title, content) {
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay active';
    modalOverlay.innerHTML = `
        <div class="modal detail-modal">
            <div class="modal-header">
                <h3 class="modal-title">${title}</h3>
                <button class="close-modal" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) modalOverlay.remove();
    });
    return modalOverlay;
}

/**
 * Open community chat room for an event
 */
function openCommunityChat(eventId) {
  // Navigate to event community page with event ID as query parameter
  window.location.href = `event-community.html?event_id=${eventId}`;
}

/**
 * Add item to cart with concurrency handling
 */
function addToCart(id, title, price, image) {
  // Use a lock to prevent race conditions
  if (window.cartLock) {
    Utils.showNotification('Please wait...', 'info');
    return;
  }

  try {
    window.cartLock = true;
    
    const existingItem = cart.find((item) => item.id === id);

    if (existingItem) {
      existingItem.quantity++;
    } else {
      // Sanitize input data before adding to cart
      cart.push({ 
        id, 
        title: Utils.escapeHtml(title), 
        price: Number(price), 
        image: Utils.escapeHtml(image), 
        quantity: 1 
      });
    }

    // Persist cart to localStorage
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart:', e);
    }

    updateCartCount();
    updateCartDisplay();
    Utils.showNotification('✓ Added to cart!', 'success');
  } finally {
    window.cartLock = false;
  }
}

/**
 * Update cart count badge
 */
function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const badge = document.getElementById('cartCount');
  if (badge) {
    badge.textContent = count;
  }
}

/**
 * Update cart display in modal
 */
function updateCartDisplay() {
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');

  if (!cartItems || !cartTotal) return;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p style="text-align: center; color: var(--color-text-secondary); padding: 2rem;">Your cart is empty</p>';
    cartTotal.style.display = 'none';
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" class="cart-item-image">
          <div class="cart-item-details">
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-price">GH₵${item.price} × ${item.quantity}</div>
            <div class="quantity-control">
              <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
              <span style="color: var(--color-text); font-weight: 600;">${item.quantity}</span>
              <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
              <button class="quantity-btn" style="margin-left: auto;" onclick="removeFromCart(${item.id})">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById('totalAmount').textContent = `GH₵${total.toFixed(2)}`;
    cartTotal.style.display = 'block';
  }
}

/**
 * Update item quantity in cart
 */
function updateQuantity(id, change) {
  const item = cart.find((item) => item.id === id);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(id);
    } else {
      updateCartCount();
      updateCartDisplay();
    }
  }
}

/**
 * Remove item from cart
 */
function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  updateCartCount();
  updateCartDisplay();
  Utils.showNotification('✓ Removed from cart', 'success');
}

/**
 * Toggle cart modal
 */
function toggleCart() {
  const modal = document.getElementById('cartModal');
  if (modal) {
    modal.classList.toggle('active');
    if (modal.classList.contains('active')) {
      updateCartDisplay();
    }
  }
}

/**
 * Checkout process
 */
function checkout() {
  if (cart.length === 0) {
    Utils.showNotification('Your cart is empty', 'error');
    return;
  }

  // Check guest mode restrictions
  if (GuestManager.isGuestMode()) {
    const canBuy = GuestManager.checkAccess('buyTickets');
    if (!canBuy) {
      return; // Guest manager will show upgrade prompt
    }
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = cart.reduce((count, item) => count + item.quantity, 0);

  // Check if user is authenticated
  if (!AuthAPI.isAuthenticated() && !GuestManager.isGuestMode()) {
    if (confirm('You need to login or continue as guest to checkout. Go to login page?')) {
      window.location.href = 'login.html';
    }
    return;
  }

  // TODO: Implement actual payment integration
  alert(
    `🎉 Proceeding to Checkout\n\nItems: ${itemCount} ticket(s)\nTotal: GH₵${total.toFixed(2)}\n\nYou will be redirected to secure payment gateway.\n\nPayment Methods:\n• MTN MoMo\n• Vodafone Cash\n• AirtelTigo Money\n• Credit/Debit Card`
  );

  // Simulate successful checkout
  setTimeout(() => {
    cart = [];
    updateCartCount();
    toggleCart();
    Utils.showNotification('✓ Order placed successfully! Check your email for tickets.', 'success');
  }, 1000);
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Close modal on outside click
  const cartModalEl = document.getElementById('cartModal');
  if (cartModalEl) {
    cartModalEl.addEventListener('click', function (e) {
      if (e.target === this) {
        toggleCart();
      }
    });
  }

  // Search on Enter key
  const searchInputEl = document.getElementById('searchInput');
  if (searchInputEl) {
    searchInputEl.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') {
        searchEvents();
      }
    });
  }
}
