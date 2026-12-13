# SJ Properties Group — Complete Working & Business Scenarios Guide

## 1. Tech Stack & Architecture
- **Frontend:** Next.js 16 (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Lucide React
- **Backend:** Next.js Server Actions (`src/lib/actions.ts`) & Route Handlers (`src/app/api/upload/route.ts`)
- **Database & Storage:** Supabase PostgreSQL, `property-images` Storage Bucket, `app_users` Authentication

---

## 2. User Roles & Permissions
| Role | How Created | Dashboard Access | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **Guest** | Not logged in | Hidden | Browse/filter properties, view details & image carousel, pinch-zoom photos, compare up to 3 properties, save to wishlist, send enquiries, or post a property (auto-creates Seller account). |
| **Buyer** | Sign Up modal (or auto-created) | **Buyer Dashboard** | View Saved/Favourite Properties, view/edit/delete **My Posted Properties**, post Buyer Requirements, send Enquiries. |
| **Seller** | Sign Up modal or Post Property | **Seller Dashboard** | View real-time stats (My Listed Properties, Total Views, Verified Leads), **Edit**, **Mark Sold/Rented**, or **Delete** own listings. |
| **Admin** | Created directly in Supabase DB (`role = 'admin'`) | **Admin Control Panel** | View **All Enquiries & Lead Notifications**, **1% Commission Ledger**, and **Create / Edit / Approve-Verify / Delete** any property. |

---

## 3. Business Scenarios

### Scenario A: Posting a Property (100% Free Listing + 1% Commission Policy)
1. Click **Post Property FREE** in the header.
2. **Step 1 (Category & Type):** Choose Transaction (`For Sale`, `For Rent`, `For Lease`), Main Category (`Agricultural Land`, `Land & Plots`, `Residential`, `Commercial`, `Industrial`, `Special`), Subcategory, and `Posted As`.
3. **Step 2 (Location & Price ₹):** Select State, District, Tehsil, Village/Locality, Headline Title, Area + Unit (`Bigha`, `Acre`, `Hectare`, `Gaj`, `Sq.ft.`), Expected Price in `₹`, and upload one or multiple photos to **Supabase Storage**.
4. **Step 3 (Category Specs):** Fill category-specific fields (e.g., Khasra Number, Irrigation, Water Source, Road Connectivity, Soil Type, Jamabandi) and Description.
5. **Step 4 (1% Policy & Publish):**
   - If **already logged in**, contact/account fields are hidden.
   - If **not logged in**, enter Full Name, Mobile, Email, and Password to **auto-login** as Seller on publish.
   - Accept the **1% Commission & Anti-Bypass Agreement** and publish directly to `public.properties`.

### Scenario B: Property Details, Image Carousel & Contact
1. Click **Details** on any property card.
2. Browse multiple uploaded photos using the `<` `>` slider arrows or top progress bars.
3. Click any photo to open full-screen **pinch-to-zoom** / **mouse-wheel zoom**.
4. Click **Contact** (`tel:` direct call) or **Send Enquiry via SJ Platform** (logs enquiry in `public.enquiries` and notifies Admin).

### Scenario C: Buyer Requirements (Reverse Marketplace)
1. Go to **Buyer Requirements** → click **Post New Requirement**.
2. If **not logged in**, the Sign In modal opens first.
3. Once logged in, submit District, Tehsil, Category, Required Area, Target Budget (`₹`), and Notes—saved to `public.buyer_requirements`.
4. Sellers can click **Pitch Property →** to respond.

### Scenario D: Admin Lead Notifications & 1% Commission Ledger
1. Sign in with an **Admin** account (created in `public.app_users` with `role = 'admin'`).
2. Open **Dashboards → Admin Control Panel** to:
   - View **All Enquiries & Lead Notifications** with buyer contact details.
   - Record closed deals in the **1% Commission & Deal Protection Ledger** (auto-calculates 1% commission).
   - Moderate, verify, edit, or delete any listing.
