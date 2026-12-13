-- ============================================================================
-- SJ PROPERTIES GROUP - SUPABASE POSTGRESQL SCHEMA & SEED DATA
-- Run this in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. PROPERTIES TABLE
CREATE TABLE IF NOT EXISTS public.properties (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('agricultural', 'land_plot', 'residential', 'commercial', 'industrial', 'special')),
  subcategory TEXT NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('For Sale', 'For Rent', 'For Lease')),
  price_inr BIGINT NOT NULL,
  area_value NUMERIC NOT NULL,
  area_unit TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Rajasthan',
  district TEXT NOT NULL,
  tehsil TEXT NOT NULL,
  locality TEXT NOT NULL,
  posted_by TEXT NOT NULL DEFAULT 'Owner',
  seller_name TEXT NOT NULL,
  seller_phone TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'Active',
  views INTEGER NOT NULL DEFAULT 0,
  lat DOUBLE PRECISION DEFAULT 26.9124,
  lng DOUBLE PRECISION DEFAULT 75.7873,
  gradient TEXT NOT NULL DEFAULT 'from-[#0F5132] via-emerald-700 to-amber-700',
  description TEXT NOT NULL,
  images TEXT[] DEFAULT '{}',
  specific_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. BUYER REQUIREMENTS TABLE
CREATE TABLE IF NOT EXISTS public.buyer_requirements (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  district TEXT NOT NULL,
  tehsil TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT NOT NULL,
  transaction_type TEXT NOT NULL DEFAULT 'For Sale',
  area_needed TEXT NOT NULL,
  budget_inr BIGINT NOT NULL,
  notes TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  pitches_count INTEGER NOT NULL DEFAULT 0,
  posted_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. ENQUIRIES TABLE
CREATE TABLE IF NOT EXISTS public.enquiries (
  id TEXT PRIMARY KEY,
  property_id TEXT REFERENCES public.properties(id) ON DELETE CASCADE,
  property_title TEXT NOT NULL,
  buyer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  seller_name TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'SJ Platform + WhatsApp Gateway',
  commission_agreed BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'Routed to Seller',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. COMMISSION DEALS TABLE
CREATE TABLE IF NOT EXISTS public.commission_deals (
  id TEXT PRIMARY KEY,
  property_id TEXT NOT NULL,
  property_title TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  seller_name TEXT NOT NULL,
  deal_amount_inr BIGINT NOT NULL,
  commission_rate NUMERIC NOT NULL DEFAULT 1.0,
  commission_inr BIGINT NOT NULL,
  agreement_signed BOOLEAN NOT NULL DEFAULT true,
  bypass_protection_active BOOLEAN NOT NULL DEFAULT true,
  payment_status TEXT NOT NULL DEFAULT 'Pending Collection',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PROPERTY REPORTS TABLE
CREATE TABLE IF NOT EXISTS public.property_reports (
  id TEXT PRIMARY KEY,
  property_id TEXT REFERENCES public.properties(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  reported_by TEXT NOT NULL DEFAULT 'Verified User',
  status TEXT NOT NULL DEFAULT 'Under Review',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. WISHLISTS TABLE
CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  property_id TEXT REFERENCES public.properties(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, property_id)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

-- Public read access for marketplace listings & requirements
CREATE POLICY "Public read properties" ON public.properties FOR SELECT USING (true);
CREATE POLICY "Public insert properties" ON public.properties FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update properties" ON public.properties FOR UPDATE USING (true);

CREATE POLICY "Public read requirements" ON public.buyer_requirements FOR SELECT USING (true);
CREATE POLICY "Public insert requirements" ON public.buyer_requirements FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update requirements" ON public.buyer_requirements FOR UPDATE USING (true);

CREATE POLICY "Public read enquiries" ON public.enquiries FOR SELECT USING (true);
CREATE POLICY "Public insert enquiries" ON public.enquiries FOR INSERT WITH CHECK (true);

CREATE POLICY "Public read commission_deals" ON public.commission_deals FOR SELECT USING (true);
CREATE POLICY "Public insert commission_deals" ON public.commission_deals FOR INSERT WITH CHECK (true);

CREATE POLICY "Public read property_reports" ON public.property_reports FOR SELECT USING (true);
CREATE POLICY "Public insert property_reports" ON public.property_reports FOR INSERT WITH CHECK (true);

CREATE POLICY "Users manage own wishlists" ON public.wishlists
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 7. APP USERS TABLE (FOR DIRECT LOGIN & SIGNUP)
CREATE TABLE IF NOT EXISTS public.app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read app_users" ON public.app_users FOR SELECT USING (true);
CREATE POLICY "Public insert app_users" ON public.app_users FOR INSERT WITH CHECK (true);

-- ============================================================================
-- SUPABASE STORAGE BUCKET FOR PROPERTY IMAGES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read property images" ON storage.objects
  FOR SELECT USING (bucket_id = 'property-images');

CREATE POLICY "Anyone can upload property images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'property-images');

-- ============================================================================
-- SEED DATA (NAGAUR, JODHPUR, JAIPUR)
-- ============================================================================
INSERT INTO public.properties (id, title, category, subcategory, transaction_type, price_inr, area_value, area_unit, state, district, tehsil, locality, posted_by, seller_name, seller_phone, verified, status, views, lat, lng, gradient, description, specific_details)
VALUES
  ('SJP-RJ-1001', '25 Bigha Fertile Irrigated Agricultural Land on Merta-Ajmer Highway', 'agricultural', 'Irrigated Land (सिंचित भूमि)', 'For Sale', 8500000, 25, 'Bigha', 'Rajasthan', 'Nagaur', 'Merta', 'Merta Road', 'Owner', 'Rameshwar Choudhary', '+91 98290-XXXXX', true, 'Active', 412, 26.6481, 74.0322, 'from-emerald-800 via-emerald-600 to-lime-700', 'Prime sweet-water irrigated agricultural land with 2 active high-yield tube wells, 3-phase agricultural electricity connection, and direct 60 ft damar road frontage near Merta Road.', '{"khasraNumber":"142/3, 143/1","irrigationFacility":"Yes (Sprinkler & Drip)","waterSource":"2 Borewells (Sweet Water)","roadConnectivity":"60 ft State Highway Frontage","landType":"Do-Mat Fertile Soil","jamabandiStatus":"Clear Single Khata Jamabandi & Girdawari Verified"}'::jsonb),
  ('SJP-RJ-1002', '300 Gaj JDA Approved East-Facing Corner Residential Plot in Pal Road', 'land_plot', 'Corner Plot', 'For Sale', 13500000, 300, 'Gaj', 'Rajasthan', 'Jodhpur', 'Jodhpur', 'Pal Road', 'Dealer', 'Marwar Prime Estates', '+91 94141-XXXXX', true, 'Active', 685, 26.2564, 72.9781, 'from-amber-700 via-yellow-600 to-emerald-800', 'Premium JDA approved corner residential plot in a gated colony off Pal Road, Jodhpur. Wide 40ft & 30ft roads on two sides, park facing, ready for immediate registry and construction.', '{"lengthWidth":"60 ft x 45 ft","roadWidth":"40 ft & 30 ft Corner Roads","cornerPlot":"Yes (Two-Side Open Corner)","facingDirection":"East-North-East (Vastu Compliant)","pattaDetails":"JDA Approved Patta & Freehold Registry"}'::jsonb),
  ('SJP-RJ-1003', '4 BHK Luxury Architect-Designed Duplex Villa in Vaishali Nagar', 'residential', 'Villa / Bungalow', 'For Sale', 24500000, 3200, 'Sq.ft.', 'Rajasthan', 'Jaipur', 'Jaipur', 'Vaishali Nagar', 'Builder', 'PinkCity Heritage Builders', '+91 98281-XXXXX', true, 'Active', 920, 26.9124, 75.7418, 'from-teal-900 via-emerald-700 to-amber-600', 'Ultra-modern 4 BHK independent duplex villa with Italian marble flooring, modular kitchen, home theater lounge, servant quarter, and covered parking for 2 SUVs.', '{"bhk":"4 BHK + Lounge","bedroomsBathrooms":"4 Bedrooms / 5 Bathrooms","floors":"G + 1 Duplex","parking":"2 Covered Car Parkings","builtUpArea":"3,200 Sq.ft.","plotArea":"220 Gaj","furnishingStatus":"Fully Furnished"}'::jsonb),
  ('SJP-RJ-1004', 'Ground Floor Double-Height Commercial Showroom in Sardarpura C-Road', 'commercial', 'Showroom', 'For Rent', 165000, 2400, 'Sq.ft.', 'Rajasthan', 'Jodhpur', 'Jodhpur', 'Sardarpura', 'Owner', 'Dr. Mahendra Singhvi', '+91 98292-XXXXX', true, 'Active', 530, 26.2775, 73.0085, 'from-slate-800 via-emerald-900 to-amber-700', 'High-footfall main C-Road retail showroom ideal for jewelry, branded apparel, electronics, or bank branch. Glass facade with dedicated customer parking.', '{"frontWidth":"40 ft Main Road Front","roadWidth":"80 ft Commercial Road","floor":"Ground Floor + Mezzanine","parking":"Dedicated Front & Basement Parking","commercialLocation":"Sardarpura Main C-Road Hub"}'::jsonb),
  ('SJP-RJ-1005', '18,000 Sq.ft. RCC Industrial Warehouse & Logistics Godown in Sitapura RIICO', 'industrial', 'Warehouse / Godown', 'For Lease', 325000, 18000, 'Sq.ft.', 'Rajasthan', 'Jaipur', 'Sanganer', 'Sitapura RIICO', 'Owner', 'Agarwal Logistics & Infra', '+91 98290-XXXXX', true, 'Active', 340, 26.7845, 75.8392, 'from-zinc-800 via-slate-700 to-emerald-800', 'PEB structure industrial warehouse with 32 ft center height, VDF trimix flooring, 4 loading/unloading docks, fire NOC, and easy 40-ft container trailer turning radius.', '{"constructionArea":"18,000 Sq.ft. Covered Shed","electricityAvailability":"125 KVA Industrial Connection","roadConnectivity":"100 ft RIICO Sector Road (NH-52 Access)","propertyDocuments":"RIICO Lease Deed, Fire NOC, Pollution NOC","otherFacilities":"4 Dock Levelers, Weighbridge Nearby, Guard Room"}'::jsonb),
  ('SJP-RJ-1006', 'Royal Heritage Marriage Garden & 24-Room Resort on Nagaur-Bikaner Road', 'special', 'Marriage Garden', 'For Sale', 47500000, 4, 'Acre', 'Rajasthan', 'Nagaur', 'Nagaur', 'Gogelao', 'Owner', 'Thakur Vikram Singh Rathore', '+91 94140-XXXXX', true, 'Active', 790, 27.2241, 73.7294, 'from-amber-800 via-orange-700 to-emerald-900', 'Running luxury wedding destination & resort featuring 2 lush lawns (capacity 2,500 guests), 24 AC heritage rooms, banquet hall, commercial kitchen, and parking for 200 cars.', '{"constructionArea":"22,000 Sq.ft. Built-up + 2 Lawns","electricityAvailability":"100 KVA + 125 KVA Silent DG Backup","roadConnectivity":"Direct NH-62 Highway Frontage","propertyDocuments":"Commercial Converted Land, Tourism & Fire NOC","otherFacilities":"24 AC Rooms, Banquet Hall, Swimming Pool, 200-Car Parking"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.buyer_requirements (id, buyer_name, district, tehsil, category, subcategory, transaction_type, area_needed, budget_inr, notes, status, pitches_count, posted_date)
VALUES
  ('REQ-501', 'Mahendra Pal Choudhary', 'Nagaur', 'Merta', 'agricultural', 'Irrigated Land (सिंचित भूमि)', 'For Sale', '20 Bigha', 5000000, 'Looking for single-owner sweet water agricultural land near Merta or Ren with clear Jamabandi.', 'Open', 3, '2026-12-08'),
  ('REQ-502', 'Dr. Kavita Sharma', 'Jodhpur', 'Jodhpur', 'land_plot', 'Commercial Plot', 'For Sale', '400 Gaj', 18000000, 'Need main road commercial plot in Shastri Nagar or Paota for diagnostic clinic & pharmacy.', 'Open', 5, '2026-12-07'),
  ('REQ-503', 'Khandelwal Textiles Pvt Ltd', 'Jaipur', 'Sanganer', 'industrial', 'Warehouse / Godown', 'For Lease', '12,000 Sq.ft.', 220000, 'Require RCC warehouse with container access in Sitapura or Bagru industrial area.', 'Open', 2, '2026-12-06')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.commission_deals (id, property_id, property_title, buyer_name, seller_name, deal_amount_inr, commission_rate, commission_inr, agreement_signed, bypass_protection_active, payment_status, date)
VALUES
  ('DEAL-901', 'SJP-RJ-0988', '15 Bigha Farm Land, Kuchaman City (Nagaur)', 'Suresh Jhajharia', 'Bhanwar Lal', 6200000, 1.0, 62000, true, true, 'Paid', '2026-11-28'),
  ('DEAL-902', 'SJP-RJ-0994', '3 BHK Builder Floor, Mansarovar (Jaipur)', 'Nitin Goyal', 'Siddharth Builders', 9500000, 1.0, 95000, true, true, 'In Escrow / Pending', '2026-12-04')
ON CONFLICT (id) DO NOTHING;
