-- Aura Wealth Supabase Database Setup Script
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)

-- Create the profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  name TEXT,
  tier TEXT DEFAULT 'Private Client',
  risk_level TEXT DEFAULT 'moderate',
  risk_score INTEGER DEFAULT 55,
  total_value NUMERIC(15,2) DEFAULT 325480.00,
  daily_earnings NUMERIC(15,2) DEFAULT 1420.50,
  daily_earnings_pct NUMERIC(5,2) DEFAULT 0.44,
  optimization_score INTEGER DEFAULT 84,
  assets JSONB,
  goals JSONB,
  notifications JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow select for authenticated users' own profile" ON public.profiles;
DROP POLICY IF EXISTS "Allow update for authenticated users' own profile" ON public.profiles;
DROP POLICY IF EXISTS "Allow insert for authenticated users' own profile" ON public.profiles;

-- Create Security Policies
CREATE POLICY "Allow select for authenticated users' own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ( auth.uid() = id );

CREATE POLICY "Allow update for authenticated users' own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ( auth.uid() = id )
  WITH CHECK ( auth.uid() = id );

CREATE POLICY "Allow insert for authenticated users' own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ( auth.uid() = id );
