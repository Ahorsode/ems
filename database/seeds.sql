-- Seed Data for Prestige Events Database
-- Run this after schema.sql to populate with sample data

USE prestige_events;

-- Insert Categories
INSERT INTO categories (name, description, language) VALUES
('Concerts', 'Live music performances and concerts', 'English'),
('Festivals', 'Cultural and music festivals', 'English'),
('Corporate', 'Business and corporate events', 'English'),
('Weddings', 'Wedding ceremonies and receptions', 'English'),
('Conferences', 'Professional conferences and seminars', 'English'),
('Workshops', 'Educational workshops and training', 'English'),
('Afrobeat Events', 'Afrobeat music and cultural events', 'English'),
('Highlife Shows', 'Traditional Highlife music performances', 'Twi'),
('Gospel Events', 'Gospel music and religious gatherings', 'English'),
('Comedy Shows', 'Stand-up comedy and entertainment', 'English');

-- Insert Sample Users (passwords are hashed for 'Password123')
-- Note: In production, use proper password hashing via API
-- The hashes below were generated with PHP's password_hash() function.
INSERT INTO users (username, email, password_hash, role, full_name, phone, location, points) VALUES
('admin', 'admin@prestige.com', '$2y$10$3g.g6t2OFWv4a1.gS0hSGeY0p80i9oM0jA99zJ8sC/8YlJj2f.5vS', 'admin', 'Admin User', '+233244123456', 'Accra', 100),
('organizer1', 'organizer@prestige.com', '$2y$10$3g.g6t2OFWv4a1.gS0hSGeY0p80i9oM0jA99zJ8sC/8YlJj2f.5vS', 'organizer', 'Kwame Mensah', '+233244234567', 'Accra', 50),
('organizer2', 'ama@prestige.com', '$2y$10$3g.g6t2OFWv4a1.gS0hSGeY0p80i9oM0jA99zJ8sC/8YlJj2f.5vS', 'organizer', 'Ama Serwaa', '+233244345678', 'Kumasi', 75),
('attendee1', 'kofi@example.com', '$2y$10$3g.g6t2OFWv4a1.gS0hSGeY0p80i9oM0jA99zJ8sC/8YlJj2f.5vS', 'attendee', 'Kofi Asante', '+233244456789', 'Accra', 25),
('attendee2', 'akua@example.com', '$2y$10$3g.g6t2OFWv4a1.gS0hSGeY0p80i9oM0jA99zJ8sC/8YlJj2f.5vS', 'attendee', 'Akua Boateng', '+233244567890', 'Kumasi', 30),
('attendee3', 'yaw@example.com', '$2y$10$3g.g6t2OFWv4a1.gS0hSGeY0p80i9oM0jA99zJ8sC/8YlJj2f.5vS', 'attendee', 'Yaw Osei', '+233244678901', 'Takoradi', 15);

-- Insert Sample Events
INSERT INTO events (organizer_id, title, description, date, time, venue, location, capacity, is_hybrid, image, approval_status, cultural_tags, category_id) VALUES
(2, 'Afrobeat Night 2025', 'Experience the best of Afrobeat music with top Ghanaian artists. Join us for an unforgettable night of music, dance, and culture.', '2025-12-15', '20:00:00', 'Accra International Conference Centre', 'Accra', 500, FALSE, 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop', 'approved', '["Afrobeat", "Highlife", "Dance"]', 1),
(2, 'Ghana Tech Summit 2025', 'Annual technology conference bringing together innovators, entrepreneurs, and tech enthusiasts from across West Africa.', '2025-11-20', '09:00:00', 'Kempinski Hotel Gold Coast City', 'Accra', 300, TRUE, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop', 'approved', '["Technology", "Innovation", "Networking"]', 5),
(3, 'Kumasi Cultural Festival', 'Celebrate Ashanti culture with traditional music, dance, food, and crafts. A family-friendly event showcasing our rich heritage.', '2025-12-01', '10:00:00', 'Kumasi Cultural Centre', 'Kumasi', 1000, FALSE, 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop', 'approved', '["Culture", "Tradition", "Ashanti", "Twi"]', 2),
(2, 'Corporate Leadership Workshop', 'Intensive workshop for business leaders focusing on modern management techniques and leadership skills.', '2025-11-10', '08:30:00', 'Movenpick Ambassador Hotel', 'Accra', 150, TRUE, 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&h=400&fit=crop', 'approved', '["Business", "Leadership", "Professional Development"]', 6),
(3, 'Gospel Music Concert', 'An evening of praise and worship featuring top gospel artists from Ghana and Nigeria.', '2025-12-25', '18:00:00', 'National Theatre of Ghana', 'Accra', 800, FALSE, 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&h=400&fit=crop', 'pending', '["Gospel", "Music", "Worship"]', 9),
(2, 'Comedy Night with Ghanaian Stars', 'Laugh out loud with Ghana''s funniest comedians in this special comedy show.', '2025-11-30', '19:00:00', 'Alliance Française', 'Accra', 200, FALSE, 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600&h=400&fit=crop', 'approved', '["Comedy", "Entertainment"]', 10),
(3, 'Wedding Expo 2025', 'Everything you need for your perfect wedding. Meet vendors, see displays, and get inspired.', '2025-11-15', '10:00:00', 'Labadi Beach Hotel', 'Accra', 400, FALSE, 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop', 'approved', '["Wedding", "Planning", "Vendors"]', 4);

-- Insert Tickets for Events
INSERT INTO tickets (event_id, type, price, quantity_available, quantity_sold) VALUES
-- Afrobeat Night
(1, 'Regular', 100.00, 300, 150),
(1, 'VIP', 250.00, 150, 75),
(1, 'Group', 80.00, 50, 20),
-- Tech Summit
(2, 'Regular', 150.00, 200, 100),
(2, 'VIP', 350.00, 100, 50),
-- Cultural Festival
(3, 'Regular', 50.00, 800, 400),
(3, 'VIP', 120.00, 200, 80),
-- Leadership Workshop
(4, 'Regular', 200.00, 150, 75),
-- Gospel Concert
(5, 'Regular', 80.00, 600, 0),
(5, 'VIP', 150.00, 200, 0),
-- Comedy Night
(6, 'Regular', 60.00, 200, 120),
-- Wedding Expo
(7, 'Regular', 30.00, 400, 200);

-- Insert Sample Registrations
INSERT INTO registrations (user_id, event_id, ticket_id, status, check_in_time) VALUES
(4, 1, 1, 'checked_in', '2025-12-15 19:45:00'),
(5, 1, 2, 'registered', NULL),
(6, 2, 4, 'checked_in', '2025-11-20 08:30:00'),
(4, 3, 6, 'registered', NULL),
(5, 4, 8, 'registered', NULL),
(6, 6, 11, 'checked_in', '2025-11-30 18:50:00');

-- Insert Sample Payments
INSERT INTO payments (registration_id, amount, method, transaction_id, status) VALUES
(1, 100.00, 'MoMo', 'MOMO-2025-001', 'completed'),
(2, 250.00, 'Card', 'CARD-2025-002', 'completed'),
(3, 150.00, 'MoMo', 'MOMO-2025-003', 'completed'),
(4, 50.00, 'MoMo', 'MOMO-2025-004', 'completed'),
(5, 200.00, 'Card', 'CARD-2025-005', 'completed'),
(6, 60.00, 'MoMo', 'MOMO-2025-006', 'completed');

-- Insert Sample Badges
INSERT INTO badges (name, description, criteria) VALUES
('Kente Star', 'For active community members who share events', '5 event shares'),
('Early Bird', 'For users who register early for events', '3 early registrations'),
('VIP Patron', 'For users who attend VIP events', '5 VIP tickets purchased'),
('Culture Enthusiast', 'For attending cultural events', '3 cultural events attended'),
('Tech Innovator', 'For attending tech events', '2 tech conferences attended');

-- Insert Sample User Badges
INSERT INTO user_badges (user_id, badge_id) VALUES
(4, 1),
(4, 2),
(5, 3),
(6, 4);

-- Insert Sample User Preferences
INSERT INTO user_preferences (user_id, preferred_categories, preferred_languages, preferred_locations) VALUES
(4, '[1, 2, 7]', '["English", "Twi"]', '["Accra", "Kumasi"]'),
(5, '[1, 5, 9]', '["English"]', '["Accra"]'),
(6, '[2, 4, 10]', '["English", "Ga"]', '["Kumasi", "Takoradi"]');

-- Insert Sample Chat Messages
INSERT INTO chat_messages (event_id, user_id, message) VALUES
(1, 4, 'So excited for this event! Who else is coming?'),
(1, 5, 'I got VIP tickets! Can''t wait!'),
(1, 6, 'Will there be food vendors?'),
(2, 4, 'Looking forward to the keynote speech'),
(3, 5, 'This is going to be amazing! Bringing the whole family');

-- Insert Sample Polls
INSERT INTO polls (event_id, question, options, created_by) VALUES
(1, 'Which artist are you most excited to see?', '["Sarkodie", "Stonebwoy", "King Promise", "Black Sherif"]', 2),
(2, 'What topic interests you most?', '["AI & Machine Learning", "Blockchain", "Mobile Development", "Cybersecurity"]', 2),
(3, 'What time should the cultural parade start?', '["10:00 AM", "11:00 AM", "12:00 PM"]', 3);

-- Insert Sample Poll Responses
INSERT INTO poll_responses (poll_id, user_id, selected_option) VALUES
(1, 4, 0),  -- Sarkodie
(1, 5, 1),  -- Stonebwoy
(1, 6, 3),  -- Black Sherif
(2, 4, 0),  -- AI & ML
(2, 6, 2),  -- Mobile Dev
(3, 5, 1);  -- 11:00 AM

-- Insert Sample Analytics Logs
INSERT INTO analytics_logs (event_id, metric_type, value, details) VALUES
(1, 'attendance', 225, '{"weather": "clear", "holiday": false, "predicted": 230}'),
(1, 'sales', 245, '{"tickets_sold": 245, "revenue": 38750}'),
(2, 'attendance', 150, '{"weather": "rainy", "holiday": false, "predicted": 180}'),
(3, 'engagement', 85, '{"poll_responses": 45, "chat_messages": 40}');

-- Insert Sample Promotions
INSERT INTO promotions (event_id, promo_type, content, target_audience, start_date, end_date) VALUES
(1, 'social_media', 'Join us for the biggest Afrobeat night of the year! Early bird tickets available now.', 'Accra youth, 18-35', '2025-11-01', '2025-12-14'),
(2, 'email', 'Ghana Tech Summit 2025 - Register now and get 20% off with code TECH20', 'Tech professionals', '2025-10-15', '2025-11-19'),
(3, 'banner', 'Kumasi Cultural Festival - Celebrating Our Heritage', 'Families in Kumasi', '2025-11-10', '2025-11-30'),
(7, 'social_media', 'Planning your dream wedding? Visit our expo for exclusive deals!', 'Engaged couples', '2025-10-20', '2025-11-14');

-- Summary
SELECT 'Database seeded successfully!' AS Status;
SELECT COUNT(*) AS total_users FROM users;
SELECT COUNT(*) AS total_events FROM events;
SELECT COUNT(*) AS total_tickets FROM tickets;
SELECT COUNT(*) AS total_registrations FROM registrations;
