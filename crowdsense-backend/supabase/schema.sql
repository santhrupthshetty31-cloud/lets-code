-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- Users (core table)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone_number VARCHAR(15) UNIQUE NOT NULL,
  phone_verified BOOLEAN DEFAULT FALSE,
  display_name VARCHAR(50),
  reputation INTEGER DEFAULT 0,
  crowd_points INTEGER DEFAULT 0,
  total_verifications INTEGER DEFAULT 0,
  correct_verifications INTEGER DEFAULT 0,
  accuracy_rate DECIMAL(3,2) DEFAULT 0,
  notification_enabled BOOLEAN DEFAULT TRUE,
  is_banned BOOLEAN DEFAULT FALSE,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Venues
CREATE TABLE venues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  category VARCHAR(50) NOT NULL, -- restaurant, temple, government, hospital, etc
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  address TEXT,
  city VARCHAR(100),
  capacity INTEGER,
  operating_hours JSONB,
  photos TEXT[],
  total_requests INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX venues_location_idx ON venues USING GIST(location);

-- User Locations (ephemeral, updated when app is open)
CREATE TABLE user_locations (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  push_token TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX user_locations_location_idx ON user_locations USING GIST(location);

-- Verification Requests
CREATE TABLE verification_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID REFERENCES users(id) ON DELETE SET NULL,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'pending', -- pending, fulfilled, expired
  verification_count INTEGER DEFAULT 0,
  avg_crowd_level VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '10 minutes'
);

-- Verifications (responses)
CREATE TABLE verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES verification_requests(id) ON DELETE CASCADE,
  verifier_id UUID REFERENCES users(id) ON DELETE SET NULL,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  crowd_level VARCHAR(20) NOT NULL, -- empty, moderate, crowded, very_crowded
  wait_time_minutes INTEGER,
  photo_url TEXT,
  notes TEXT,
  distance_from_venue INTEGER, -- meters
  response_time_seconds INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Points Transactions
CREATE TABLE points_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL, -- can be negative
  transaction_type VARCHAR(50) NOT NULL, -- verification, bonus, redemption
  description TEXT,
  verification_id UUID REFERENCES verifications(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscriptions
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tier VARCHAR(20) NOT NULL, -- free, premium, business
  status VARCHAR(20) DEFAULT 'active',
  expires_at TIMESTAMP WITH TIME ZONE,
  razorpay_subscription_id VARCHAR(100),
  amount_paid DECIMAL(10,2),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Venue Unlocks (pay-per-check)
CREATE TABLE venue_unlocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '24 hours',
  amount_paid DECIMAL(10,2),
  razorpay_payment_id VARCHAR(100)
);

-- Points Redemptions
CREATE TABLE points_redemptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  reward_type VARCHAR(50) NOT NULL, -- mobile_recharge, voucher, premium
  points_spent INTEGER NOT NULL,
  reward_value DECIMAL(10,2),
  status VARCHAR(20) DEFAULT 'pending',
  voucher_code VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Find nearby users for notifications
CREATE OR REPLACE FUNCTION find_nearby_users(lat DOUBLE PRECISION, lng DOUBLE PRECISION, radius INTEGER)
RETURNS TABLE (user_id UUID, distance_meters INTEGER, reputation INTEGER, push_token TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ul.user_id,
    ST_Distance(ul.location::geography, ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography)::INTEGER,
    u.reputation,
    ul.push_token
  FROM user_locations ul
  JOIN users u ON u.id = ul.user_id
  WHERE ST_DWithin(ul.location::geography, ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography, radius)
    AND u.notification_enabled = true
    AND u.is_banned = false
    AND ul.updated_at > NOW() - INTERVAL '30 minutes'
  ORDER BY distance_meters
  LIMIT 50;
END;
$$ LANGUAGE plpgsql;

-- Increment user points atomically
CREATE OR REPLACE FUNCTION increment_user_points(user_id_param UUID, points_to_add INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE users
  SET crowd_points = crowd_points + points_to_add,
      total_verifications = total_verifications + 1
  WHERE id = user_id_param;
END;
$$ LANGUAGE plpgsql;
