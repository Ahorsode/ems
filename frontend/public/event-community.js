/**
 * Event Community - Chat, Polls, and Member Management
 */

// Global state
let currentEventId = null;
let currentUser = null;
let isOrganizer = false;
let messages = [];
let polls = [];
let pinnedMessages = [];
let currentTab = 'chat';

// Initialize on page load
document.addEventListener('DOMContentLoaded', async function() {
    // Get event ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    currentEventId = urlParams.get('event_id') || urlParams.get('eventId');
    
    if (!currentEventId) {
        alert('Event not found');
        window.history.back();
        return;
    }

    // Check authentication
    if (AuthAPI.isAuthenticated()) {
        currentUser = AuthAPI.getCurrentUser();
    } else if (GuestManager.isGuestMode()) {
        currentUser = {
            user_id: 'guest_' + Date.now(),
            email: 'Guest User',
            role: GuestManager.getGuestType()
        };
    } else {
        if (confirm('You need to login or continue as guest to access the community. Go to login?')) {
            window.location.href = 'login.html';
        }
        return;
    }

    // Load event details
    await loadEventDetails();
    
    // Check if user has access (purchased ticket or is organizer)
    await checkAccess();
    
    // Load initial data
    await loadMessages();
    await loadPolls();
    
    // Setup real-time updates (polling every 5 seconds)
    setInterval(loadMessages, 5000);
    setInterval(loadPolls, 10000);
});

/**
 * Load event details
 */
async function loadEventDetails() {
    try {
        const event = await EventsAPI.getEvent(currentEventId);
        
        document.getElementById('eventTitle').textContent = event.title;
        document.getElementById('eventDate').textContent = `📅 ${Utils.formatDate(event.date, event.time)}`;
        document.getElementById('eventLocation').textContent = `📍 ${event.venue}, ${event.location}`;
        
        // Check if current user is organizer
        if (currentUser.user_id === event.organizer_id || currentUser.role === 'admin') {
            isOrganizer = true;
            document.getElementById('organizerControls').classList.add('active');
        }
    } catch (error) {
        console.error('Error loading event:', error);
        alert('Failed to load event details');
    }
}

/**
 * Check if user has access to community
 */
async function checkAccess() {
    // TODO: Check if user has purchased ticket or is organizer
    // For now, allow all authenticated users
    return true;
}

/**
 * Load chat messages
 */
async function loadMessages() {
    try {
        const response = await APIClient.get(API_CONFIG.ENDPOINTS.EVENT_MESSAGES(currentEventId));
        messages = response.messages || [];
        renderMessages();
    } catch (error) {
        console.error('Error loading messages:', error);
        // Show error in UI
        const container = document.getElementById('messagesContainer');
        if (messages.length === 0) {
            container.innerHTML = '<div style="text-align: center; padding: 2rem; color: var(--color-text-secondary);">Unable to load messages. Please try again.</div>';
        }
    }
}

/**
 * Render messages to DOM
 */
function renderMessages() {
    const container = document.getElementById('messagesContainer');
    const pinnedContainer = document.getElementById('pinnedMessagesList');
    
    // Separate pinned and regular messages
    pinnedMessages = messages.filter(m => m.is_pinned);
    const regularMessages = messages.filter(m => !m.is_pinned);
    
    // Show/hide pinned section
    if (pinnedMessages.length > 0) {
        document.getElementById('pinnedMessages').classList.add('active');
        pinnedContainer.innerHTML = pinnedMessages.map(msg => createMessageHTML(msg, true)).join('');
    } else {
        document.getElementById('pinnedMessages').classList.remove('active');
    }
    
    // Render regular messages
    container.innerHTML = regularMessages.map(msg => createMessageHTML(msg, false)).join('');
    
    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
}

/**
 * Create message HTML
 */
function createMessageHTML(msg, isPinnedView = false) {
    const initials = msg.user_name.split(' ').map(n => n[0]).join('').toUpperCase();
    const timeAgo = formatTimeAgo(new Date(msg.timestamp));
    const isCurrentUser = msg.user_id === currentUser.user_id;
    
    return `
        <div class="message ${msg.is_pinned && !isPinnedView ? 'pinned' : ''}" data-message-id="${msg.message_id}">
            <div class="message-avatar">${initials}</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-author">${msg.user_name}</span>
                    ${msg.is_organizer ? '<span class="organizer-badge">Organizer</span>' : ''}
                    <span class="message-time">${timeAgo}</span>
                </div>
                <div class="message-text">${msg.message}</div>
                <div class="message-actions">
                    ${isOrganizer && !msg.is_pinned ? `
                        <button class="message-action" onclick="pinMessage(${msg.message_id})">
                            📌 Pin
                        </button>
                    ` : ''}
                    ${isOrganizer && msg.is_pinned ? `
                        <button class="message-action" onclick="unpinMessage(${msg.message_id})">
                            📌 Unpin
                        </button>
                    ` : ''}
                    ${(isCurrentUser || isOrganizer) ? `
                        <button class="message-action" onclick="deleteMessage(${msg.message_id})">
                            🗑️ Delete
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

/**
 * Send message
 */
async function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    try {
        await APIClient.post(
            API_CONFIG.ENDPOINTS.EVENT_MESSAGES(currentEventId),
            { message }
        );
        
        // Clear input
        input.value = '';
        input.style.height = 'auto';
        
        // Reload messages
        await loadMessages();
        
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Failed to send message. Please try again.');
    }
}

/**
 * Handle Enter key in message input
 */
function handleEnter(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

/**
 * Pin message (organizer only)
 */
async function pinMessage(messageId) {
    if (!isOrganizer) {
        alert('Only organizers can pin messages');
        return;
    }
    
    try {
        await APIClient.post(API_CONFIG.ENDPOINTS.PIN_MESSAGE(currentEventId, messageId));
        await loadMessages();

    } catch (error) {
        console.error('Error pinning message:', error);
        alert('Failed to pin message');
    }
}

/**
 * Unpin message (organizer only)
 */
async function unpinMessage(messageId) {
    if (!isOrganizer) return;
    
    try {
        await APIClient.post(API_CONFIG.ENDPOINTS.UNPIN_MESSAGE(currentEventId, messageId));
        await loadMessages();
    } catch (error) {
        console.error('Error unpinning message:', error);
    }
}

/**
 * Delete message
 */
async function deleteMessage(messageId) {
    if (!confirm('Delete this message?')) return;
    
    try {
        await APIClient.delete(API_CONFIG.ENDPOINTS.EVENT_MESSAGE_DETAIL(currentEventId, messageId));
        await loadMessages();
    } catch (error) {
        console.error('Error deleting message:', error);
        alert('Failed to delete message');
    }
}

/**
 * Load polls
 */
async function loadPolls() {
    try {
        const response = await APIClient.get(API_CONFIG.ENDPOINTS.EVENT_POLLS(currentEventId));
        polls = response.polls || [];
        
        // Transform API response to match expected format
        polls = polls.map(poll => ({
            ...poll,
            options: poll.options_with_stats || [],
            created_by: poll.created_by_name || poll.created_by_full_name || 'Unknown'
        }));
        
        renderPolls();
    } catch (error) {
        console.error('Error loading polls:', error);
    }
}

/**
 * Render polls
 */
function renderPolls() {
    const container = document.getElementById('pollsList');
    
    if (polls.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 4rem; color: var(--color-text-secondary);">
                <h3>No polls yet</h3>
                <p>The organizer hasn't created any polls.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = polls.map(poll => `
        <div class="poll-card">
            <div class="poll-header">
                <h3 class="poll-question">${poll.question}</h3>
                <span class="poll-status">${poll.is_active ? 'Active' : 'Closed'}</span>
            </div>
            <div class="poll-options">
                ${poll.options.map((option, index) => `
                    <div class="poll-option ${poll.user_voted ? '' : 'clickable'}" 
                         onclick="${poll.user_voted ? '' : `votePoll(${poll.poll_id}, ${index})`}">
                        <div class="poll-option-text">${option.text}</div>
                        <div class="poll-option-bar">
                            <div class="poll-option-fill" style="width: ${option.percentage}%"></div>
                        </div>
                        <div class="poll-option-stats">
                            <span>${option.votes} votes</span>
                            <span>${option.percentage}%</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="poll-footer">
                <div class="poll-meta">
                    ${poll.total_votes} total votes • Created by ${poll.created_by}
                </div>
                ${isOrganizer ? `
                    <button class="message-action" onclick="closePoll(${poll.poll_id})">
                        ${poll.is_active ? 'Close Poll' : 'Reopen Poll'}
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

/**
 * Vote on poll
 */
async function votePoll(pollId, optionIndex) {
    try {
        await APIClient.post(
            API_CONFIG.ENDPOINTS.POLL_VOTE(currentEventId, pollId),
            { option_index: optionIndex }
        );
        await loadPolls();
    } catch (error) {
        console.error('Error voting:', error);
        alert(error.message || 'Failed to vote on poll');
    }
}

/**
 * Close/Reopen poll (organizer only)
 */
async function closePoll(pollId) {
    if (!isOrganizer) return;
    
    try {
        await APIClient.patch(API_CONFIG.ENDPOINTS.POLL_TOGGLE(currentEventId, pollId));
        await loadPolls();
    } catch (error) {
        console.error('Error toggling poll:', error);
        alert('Failed to toggle poll');
    }
}

/**
 * Open create poll modal
 */
function openCreatePoll() {
    if (!isOrganizer) {
        alert('Only organizers can create polls');
        return;
    }
    document.getElementById('createPollModal').classList.add('active');
}

/**
 * Close create poll modal
 */
function closeCreatePoll() {
    document.getElementById('createPollModal').classList.remove('active');
    document.getElementById('createPollForm').reset();
    
    // Reset to 2 options
    const builder = document.getElementById('pollOptionsBuilder');
    builder.innerHTML = `
        <div class="poll-option-input">
            <input type="text" class="form-input" placeholder="Option 1" required>
        </div>
        <div class="poll-option-input">
            <input type="text" class="form-input" placeholder="Option 2" required>
        </div>
    `;
}

/**
 * Add poll option
 */
function addPollOption() {
    const builder = document.getElementById('pollOptionsBuilder');
    const optionCount = builder.children.length + 1;
    
    if (optionCount > 10) {
        alert('Maximum 10 options allowed');
        return;
    }
    
    const optionDiv = document.createElement('div');
    optionDiv.className = 'poll-option-input';
    optionDiv.innerHTML = `
        <input type="text" class="form-input" placeholder="Option ${optionCount}" required>
        <button type="button" class="btn-remove" onclick="this.parentElement.remove()">×</button>
    `;
    builder.appendChild(optionDiv);
}

/**
 * Submit poll
 */
async function submitPoll(event) {
    event.preventDefault();
    
    const question = document.getElementById('pollQuestion').value;
    const optionInputs = document.querySelectorAll('#pollOptionsBuilder input');
    const options = Array.from(optionInputs).map(input => input.value);
    
    try {
        await APIClient.post(
            API_CONFIG.ENDPOINTS.EVENT_POLLS(currentEventId),
            { question, options }
        );
        
        await loadPolls();
        closeCreatePoll();
        
        // Switch to polls tab
        switchTab('polls');
        
    } catch (error) {
        console.error('Error creating poll:', error);
        alert('Failed to create poll');
    }
}

/**
 * Switch tabs
 */
function switchTab(tab) {
    currentTab = tab;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.closest('.tab-btn').classList.add('active');
    
    // Update section title
    const titles = {
        chat: 'Chat Room',
        polls: 'Polls',
        members: 'Members'
    };
    document.getElementById('sectionTitle').textContent = titles[tab];
    
    // Show/hide sections
    document.getElementById('chatSection').style.display = tab === 'chat' ? 'flex' : 'none';
    document.getElementById('pollsSection').classList.toggle('active', tab === 'polls');
    document.getElementById('membersSection').classList.toggle('active', tab === 'members');
    
    // Show/hide organizer controls
    const showControls = tab === 'polls' && isOrganizer;
    document.getElementById('organizerControls').style.display = showControls ? 'block' : 'none';
}

/**
 * Utility: Format time ago using Intl.RelativeTimeFormat
 */
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const timeUnits = {
  year: 24 * 60 * 60 * 1000 * 365,
  month: 24 * 60 * 60 * 1000 * 30,
  week: 24 * 60 * 60 * 1000 * 7,
  day: 24 * 60 * 60 * 1000,
  hour: 60 * 60 * 1000,
  minute: 60 * 1000,
  second: 1000
};

function formatTimeAgo(date) {
    const elapsed = date - new Date();

    for (const unit in timeUnits) {
        if (Math.abs(elapsed) > timeUnits[unit] || unit === 'second') {
            return rtf.format(Math.round(elapsed / timeUnits[unit]), unit);
        }
    }
}
