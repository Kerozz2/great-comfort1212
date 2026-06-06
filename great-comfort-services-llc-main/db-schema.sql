CREATE TABLE IF NOT EXISTS bookings (
  id text PRIMARY KEY,
  trip_id text NOT NULL UNIQUE,
  booking_type text NOT NULL,
  trip_type text NOT NULL,
  passenger_first_name text NOT NULL,
  passenger_last_name text NOT NULL,
  passenger_phone text NOT NULL,
  passenger_email text,
  passenger_relation text,
  vehicle_type text NOT NULL,
  vehicle_label text NOT NULL,
  passengers integer NOT NULL,
  total_miles numeric,
  waiting_hours numeric,
  estimate_cents integer NOT NULL,
  needs_manual_quote boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_requests (
  id text PRIMARY KEY,
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
