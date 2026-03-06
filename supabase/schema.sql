-- QuickFix Database Schema for Supabase
-- Run this entire script in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'worker', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workers table
CREATE TABLE IF NOT EXISTS workers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_category TEXT NOT NULL,
  service_id UUID REFERENCES services(id),
  experience INTEGER DEFAULT 0,
  hourly_rate NUMERIC(10,2) NOT NULL DEFAULT 0,
  rating NUMERIC(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  bio TEXT,
  location TEXT,
  service_radius INTEGER DEFAULT 10,
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected', 'suspended')),
  id_proof_url TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Worker availability
CREATE TABLE IF NOT EXISTS worker_availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  available_days TEXT[] DEFAULT ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday'],
  hours_start TEXT DEFAULT '08:00',
  hours_end TEXT DEFAULT '20:00',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES profiles(id),
  worker_id UUID NOT NULL REFERENCES workers(id),
  service_id UUID REFERENCES services(id),
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  duration INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','in_progress','completed','cancelled','rejected')),
  location TEXT NOT NULL,
  notes TEXT,
  total_price NUMERIC(10,2) NOT NULL,
  platform_commission NUMERIC(10,2),
  worker_earnings NUMERIC(10,2),
  booking_type TEXT DEFAULT 'immediate' CHECK (booking_type IN ('immediate','scheduled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  customer_id UUID NOT NULL REFERENCES profiles(id),
  worker_id UUID NOT NULL REFERENCES workers(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(booking_id)
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  amount NUMERIC(10,2) NOT NULL,
  payment_method TEXT DEFAULT 'cash' CHECK (payment_method IN ('upi','credit_card','debit_card','cash')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed','refunded')),
  razorpay_order_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================
-- Seed Data
-- =====================

INSERT INTO services (service_name, description, icon) VALUES
  ('Electrician',   'Fix wiring, switches, fans, and electrical issues',    '⚡'),
  ('Plumber',       'Repair pipes, taps, drainage, and water systems',       '🔧'),
  ('Home Cleaner',  'Deep cleaning, mopping, and sanitization',              '🧹'),
  ('Cook',          'Home-cooked meals — breakfast, lunch, dinner',          '🍳'),
  ('Driver',        'Personal driver for daily commute or trips',            '🚗'),
  ('Babysitter',    'Safe, caring babysitting for infants and toddlers',     '👶'),
  ('Elder Care',    'Compassionate assistance for senior citizens',          '🤝'),
  ('Gardener',      'Lawn mowing, pruning, and garden maintenance',          '🌿')
ON CONFLICT DO NOTHING;

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_availability ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, write own
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Services: public read
CREATE POLICY "Services are public" ON services FOR SELECT USING (true);

-- Workers: public read
CREATE POLICY "Workers are publicly viewable" ON workers FOR SELECT USING (true);
CREATE POLICY "Workers can update own record" ON workers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Authenticated users can insert worker" ON workers FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Worker availability: public read, worker write
CREATE POLICY "Availability is public" ON worker_availability FOR SELECT USING (true);
CREATE POLICY "Worker can manage own availability" ON worker_availability FOR ALL USING (
  worker_id IN (SELECT id FROM workers WHERE user_id = auth.uid())
);

-- Bookings: customer/worker can see their own
CREATE POLICY "Customers see own bookings" ON bookings FOR SELECT USING (
  auth.uid() = customer_id OR
  worker_id IN (SELECT id FROM workers WHERE user_id = auth.uid())
);
CREATE POLICY "Customers can insert bookings" ON bookings FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Workers can update booking status" ON bookings FOR UPDATE USING (
  worker_id IN (SELECT id FROM workers WHERE user_id = auth.uid()) OR
  auth.uid() = customer_id
);

-- Reviews: public read, customer insert
CREATE POLICY "Reviews are public" ON reviews FOR SELECT USING (true);
CREATE POLICY "Customers can insert reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = customer_id);

-- Payments: user sees own
CREATE POLICY "Users see own payments" ON payments FOR SELECT USING (
  booking_id IN (SELECT id FROM bookings WHERE customer_id = auth.uid())
);
CREATE POLICY "System inserts payments" ON payments FOR INSERT WITH CHECK (
  booking_id IN (SELECT id FROM bookings WHERE customer_id = auth.uid())
);
