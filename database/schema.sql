 1. Users Table: Handles registration/login for organizers, attendees, vendors. Supports roles for access control.
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,  -- Hashed for security
    role ENUM('organizer', 'attendee',  'admin') NOT NULL DEFAULT 'attendee',  -- Roles from core features
    full_name VARCHAR(100),
    phone VARCHAR(20),  -- For MoMo integration
    location VARCHAR(100),  -- e.g., Accra, Kumasi for local relevance
    profile_pic_url VARCHAR(255),  -- For social features
    points INT DEFAULT 0,  -- For gamification (new idea)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Categories/Tags Table: For event categorization and cultural tags (e.g., Afrobeat, Twi Seminar) to support search, discovery, and future AI matchmaking.
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,  -- e.g., 'Concerts', 'Festivals', 'Corporate'
    description TEXT,
    language ENUM('English', 'Twi', 'Ga', 'Ewe', 'Other') DEFAULT 'English'  -- Cultural relevance for Ghana
);

-- 3. Events Table: Core for event creation/posting (open/restricted via approval_status). Includes details from existing systems plus cultural tags.
CREATE TABLE events (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    organizer_id INT NOT NULL,  -- Foreign key to users
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    venue VARCHAR(255) NOT NULL,  -- e.g., Accra International Conference Centre
    location VARCHAR(100),  -- e.g., Accra, Kumasi
    capacity INT DEFAULT 0,  -- For attendee tracking
    is_hybrid BOOLEAN DEFAULT FALSE,  -- Support for post-COVID trends
    image VARCHAR(500),  -- Event image URL
    approval_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',  -- For restricted posting (like Ayalogbook)
    cultural_tags JSON,  -- Array of tags e.g., ["Afrobeat", "Highlife"] for personalization
    category_id INT,  -- Foreign key for categorization
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (organizer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL
);

-- Index for search/discovery
CREATE INDEX idx_events_date_location ON events(event_date, location);

-- 4. Tickets Table: For online ticket sales (types, prices) from existing systems like Ayatickets/Ticketplace.
CREATE TABLE tickets (
    ticket_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    type ENUM('Regular', 'VIP', 'Group') NOT NULL DEFAULT 'Regular',  -- Tiered pricing
    price DECIMAL(10, 2) NOT NULL,  -- In GH₵
    quantity_available INT NOT NULL,
    quantity_sold INT DEFAULT 0,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
);

-- 5. Registrations/Attendances Table: For attendee registration and tracking (from Ayalogbook/Event Registration Master).
CREATE TABLE registrations (
    registration_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,  -- Attendee
    event_id INT NOT NULL,
    ticket_id INT,  -- Linked to purchased ticket
    status ENUM('registered', 'checked_in', 'no_show') DEFAULT 'registered',
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    check_in_time TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id) ON DELETE SET NULL
);

-- 6. Payments Table: For transaction records (MoMo, cards) from existing systems; supports refunds for no-shows.
CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    registration_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    method ENUM('MoMo', 'Card', 'Cash') DEFAULT 'MoMo',  -- Local payment focus
    transaction_id VARCHAR(100) UNIQUE,  -- From payment gateway (simulated)
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (registration_id) REFERENCES registrations(registration_id) ON DELETE CASCADE
);

-- 7. Chat Messages Table: For community-driven social layer (new core idea) – event-specific chats.
CREATE TABLE chat_messages (
    message_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT NOT NULL,
    guest_session_id INT,  -- For guest users
    message TEXT NOT NULL,
    is_pinned BOOLEAN DEFAULT FALSE,  -- Organizer can pin messages
    pinned_by INT,  -- User ID who pinned
    pinned_at TIMESTAMP NULL,
    is_deleted BOOLEAN DEFAULT FALSE,  -- Soft delete
    deleted_by INT,
    deleted_at TIMESTAMP NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (guest_session_id) REFERENCES guest_sessions(session_id) ON DELETE SET NULL,
    FOREIGN KEY (pinned_by) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (deleted_by) REFERENCES users(user_id) ON DELETE SET NULL
);

-- 8. Polls Table: Part of social layer – polls for engagement (e.g., "Which artist?").
CREATE TABLE polls (
    poll_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    question VARCHAR(255) NOT NULL,
    options JSON NOT NULL,  -- Array e.g., ["Option1", "Option2"]
    created_by INT NOT NULL,  -- User ID
    is_active BOOLEAN DEFAULT TRUE,  -- Organizer can close poll
    total_votes INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMP NULL,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Event Community Access Table: Track who can access event community
CREATE TABLE event_community_access (
    access_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT,  -- NULL for guests
    guest_session_id INT,  -- NULL for registered users
    access_granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    access_type ENUM('organizer', 'ticket_holder', 'guest') NOT NULL,
    last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (guest_session_id) REFERENCES guest_sessions(session_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_access (event_id, user_id),
    UNIQUE KEY unique_guest_access (event_id, guest_session_id)
);

-- 9. Poll Responses Table: User votes for polls (social engagement).
CREATE TABLE poll_responses (
    response_id INT AUTO_INCREMENT PRIMARY KEY,
    poll_id INT NOT NULL,
    user_id INT NOT NULL,
    selected_option INT NOT NULL,  -- Index in options array
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_vote (poll_id, user_id),  -- Prevent multiple votes
    FOREIGN KEY (poll_id) REFERENCES polls(poll_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 10. Badges Table: For gamification (new idea) – e.g., "Kente Star" badges.
CREATE TABLE badges (
    badge_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,  -- e.g., "Kente Star"
    description TEXT,
    criteria VARCHAR(255)  -- e.g., "5 referrals"
);

-- 11. User Badges Table: Links users to earned badges (gamification).
CREATE TABLE user_badges (
    user_badge_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    badge_id INT NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (badge_id) REFERENCES badges(badge_id) ON DELETE CASCADE
);

-- 12. User Preferences Table: For future AI-Powered Cultural Matchmaking (new idea) – stores preferences for recommendations.
CREATE TABLE user_preferences (
    preference_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    preferred_categories JSON,  -- Array of category_ids
    preferred_languages JSON,  -- e.g., ["Twi", "English"]
    preferred_locations JSON,  -- e.g., ["Accra", "Kumasi"]
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 13. Analytics Logs Table: For predictive analytics (future new idea) – logs for attendance forecasts, weather integration, etc.
CREATE TABLE analytics_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    metric_type ENUM('attendance', 'sales', 'engagement') NOT NULL,
    value INT NOT NULL,  -- e.g., predicted turnout
    log_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details JSON,  -- e.g., {"weather": "rainy", "holiday": true}
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
);

-- 14. Event Promotions Table: For digital marketing/promotion from existing systems (e.g., Geovision Services integration ideas).
CREATE TABLE promotions (
    promo_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    promo_type ENUM('social_media', 'email', 'banner') NOT NULL,
    content TEXT,
    target_audience VARCHAR(255),  -- e.g., "Accra youth"
    start_date DATE,
    end_date DATE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
);

-- 15. Guest Sessions Table: Track guest mode sessions for organizers
CREATE TABLE guest_sessions (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    session_token VARCHAR(255) UNIQUE NOT NULL,  -- Unique token for guest session
    guest_type ENUM('public', 'organizer') NOT NULL DEFAULT 'public',
    guest_email VARCHAR(100),  -- Optional email for guest
    guest_name VARCHAR(100),  -- Optional name for guest
    event_id INT,  -- For organizer guests, linked to their event
    event_duration_hours INT,  -- How long the event will last
    session_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    session_end TIMESTAMP,  -- Calculated based on event duration
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
);

-- 16. Login Logs Table: Track all login attempts and sessions
CREATE TABLE login_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,  -- NULL for guest sessions
    guest_session_id INT,  -- NULL for registered users
    email VARCHAR(100),
    login_type ENUM('user', 'guest', 'admin') NOT NULL,
    status ENUM('success', 'failed', 'locked') NOT NULL,
    ip_address VARCHAR(45),  -- Support IPv6
    user_agent TEXT,  -- Browser/device info
    failure_reason VARCHAR(255),  -- Why login failed
    login_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    logout_timestamp TIMESTAMP NULL,
    session_duration INT,  -- In minutes
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (guest_session_id) REFERENCES guest_sessions(session_id) ON DELETE SET NULL
);

-- 17. Guest Event Tracking Table: Track events created by guest organizers
CREATE TABLE guest_event_tracking (
    tracking_id INT AUTO_INCREMENT PRIMARY KEY,
    guest_session_id INT NOT NULL,
    event_id INT NOT NULL,
    event_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    event_status ENUM('active', 'completed', 'cancelled') DEFAULT 'active',
    conversion_status ENUM('pending', 'converted', 'expired') DEFAULT 'pending',  -- Did guest sign up?
    converted_user_id INT,  -- If guest converted to full account
    FOREIGN KEY (guest_session_id) REFERENCES guest_sessions(session_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (converted_user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- Additional Indexes for Performance
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_registrations_event ON registrations(event_id);
CREATE INDEX idx_chat_messages_event ON chat_messages(event_id);
CREATE INDEX idx_chat_messages_pinned ON chat_messages(event_id, is_pinned);
CREATE INDEX idx_chat_messages_timestamp ON chat_messages(event_id, timestamp);
CREATE INDEX idx_polls_event ON polls(event_id, is_active);
CREATE INDEX idx_poll_responses_poll ON poll_responses(poll_id);
CREATE INDEX idx_community_access_event ON event_community_access(event_id);
CREATE INDEX idx_community_access_user ON event_community_access(user_id);
CREATE INDEX idx_guest_sessions_token ON guest_sessions(session_token);
CREATE INDEX idx_guest_sessions_active ON guest_sessions(is_active, session_end);
CREATE INDEX idx_login_logs_user ON login_logs(user_id, login_timestamp);
CREATE INDEX idx_login_logs_type ON login_logs(login_type, status);
CREATE INDEX idx_guest_tracking_session ON guest_event_tracking(guest_session_id);

-- Sample Data Insertion (for testing; based on chat examples)
INSERT INTO categories (name, description, language) VALUES ('Concerts', 'Music events like Afrobeat', 'English');
INSERT INTO badges (name, description, criteria) VALUES ('Kente Star', 'For active sharers', '5 referrals');
