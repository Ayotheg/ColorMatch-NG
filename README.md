# ColorMatch NG

> **Your Vision. Perfectly Mixed.**  
> An AI-powered Nigerian paint color studio built around **70 verified Finecoat & Prestige** paint codes — combining an OKLab/LRV catalog-locked 6-step color wizard, multimodal live camera & photo room chat powered by **Google Gemini (`gemini-3.5-flash-lite`)**, and a **Supabase-synced Cloud Color Vault** alongside instant **Guest Mode**.

---

## 🧠 The Problem It Solves

Customers walk into a paint shop knowing they want to repaint — whether for a bedroom, living lounge, kitchen, exterior facade, or office — but often aren't sure which shades harmonize with existing tiles, curtains, furniture, or local Nigerian lighting conditions. ColorMatch NG bridges the gap from inspiration to the mixing counter: users can either walk through a quick guided studio flow or show the AI their real room via live camera / photo upload, then walk out with **verified Finecoat & Prestige paint codes**, a ceiling/trim pairing plan, shop notes for dual codes or pigment depth differences, and a shareable shopkeeper mixing slip.

---

## ✨ Key Features

- **🔐 Progressive Email-First Authentication (`/` & `/auth`)**
  - Single smoked-glass card powered by a 5-step state machine (`email` → `password` → `create` / `reset` / `help`) with smooth `160ms` transitions (honoring `prefers-reduced-motion`).
  - Zero Sign In / Create Account tabs: validates email first, signs in with password, or automatically branches via Supabase `auth_email_status` RPC for unregistered accounts (`create`), Google OAuth-only emails (`Continue with Google`), wrong passwords (`Forgot password?`), and account recovery (`help`).
  - **OTP Email Password Reset:** Sends a one-time numeric code (`inputMode="numeric"`, `autoComplete="one-time-code"`), verifies the single-use OTP cleanly, updates the password, and closes the temporary recovery session safely before signing back in.
  - **Password Manager Support & Guest Bypass:** Visually hidden `autoComplete="username"` field across credential steps plus an unobtrusive **Continue as Guest** path directly into the studio.
  - **6-Scene Nigerian Architectural Slideshow:** Pure-opacity GPU-isolated crossfade across Lagos and Abuja spaces — full-height straight split panel on desktop and auto-shuffling hero background above a curved-top sheet on mobile.

- **📷 Matchi AI Room Vision & Live Camera Chat (`/chat` + `POST /api/chat`)**
  - Multimodal **Google Gemini (`gemini-3.5-flash-lite`)** consultation featuring a minimal unified composer, in-flight **Stop** abort control, full-screen two-control live camera viewfinder, gallery image uploads with client-side brightness/dominant-color extraction, and enum-locked server hydration.
  - Returns structured Nigerian paint chart recommendations directly inside chat as interactive Finecoat & Prestige swatch cards with one-tap **Save** and handoff to the **Mixing Slip & Share PNG** screen (`/results`).

- **🧩 6-Step Context-Aware Paint Studio (`/step1-room` → `/step6-concerns` + `/exterior`)**
  - **Step 1 — Room Type (`/step1-room`):** Bedroom, Living Room, Kitchen, Bathroom, Office / School, and Exterior & Facade — plus a quiet optional *"Ask Matchi AI"* escape hatch.
  - **Step 1B — Exterior Zone (`/exterior`):** Main Facade, Gate & Fence, Patio / Veranda, Pool & Courtyard, and Garage & Compound tuned for Nigerian sun/rain durability.
  - **Step 2 — Occupants (`/step2-who-is-it`):** Family with Kids, Adults Only, Elderly & Calm, Guests & Hosting.
  - **Step 3 — Color in Mind (`/step3-color-in-mind`):** Searchable verified Nigerian Finecoat & Prestige chart (44 interior shades + 26 exterior Texcoat shades), custom mood description, or *"Let AI decide"*.
  - **Step 4 — Element Matching (`/step4-matching`):** Match curtains, furniture, floor tiles, wallpaper, cabinets, gates, or roofs against the **default Nigerian paint chart** or a custom color picker, or start with a blank canvas.
  - **Step 5 — Paint Finish (`/step5-paint-type`):** Emulsion, Satin, Texcoat, and Gloss.
  - **Step 6 — Special Concerns (`/step6-concerns`):** Tailored room/weather/budget notes before generating the palette.

- **🧾 Shopkeeper Mixing Slip & Shareable PNG Card (`/results`)**
  - Displays the recommended primary color plus complementary wall/ceiling/trim pairings with exact dual/single paint codes, LRV contrast adaptation, shop notes, and plain-English reasoning.
  - One-tap **Save / Unsave** toggle, client-side Canvas-rendered **Share / Download PNG Mixing Slip** (`generateResultCardImage.js`), and one-tap **Google Maps** nearby paint-shop search.

- **🗄️ Cloud Color Vault & Profile (`/saved` & `/profile`)**
  - Stores guest palettes locally in `localStorage` and automatically syncs saved matches to PostgreSQL via Supabase upon sign-in.
  - Room filter pills, saved-palette KPI summary (matches, rooms, paint codes), auto-save toggle, creator support card, and JSON palette export.

- **📱 Responsive "Earthen Digital Atelier" Interface**
  - **Desktop (`md+`):** Unified `max-w-6xl` studio grid, bespoke multi-column Bento cards, fixed pure-flex liquid-glass capsule navbar with single-line nowrap pills, and dedicated bottom `QuizActionBar` (`Back` + live selection hint + primary CTA).
  - **Mobile (`< md`):** Airy spacing with 16px input sizing to prevent iOS Safari zoom, lightweight floating `>` orb for step navigation, and an icon-only liquid-glass floating bottom dock (`BottomDock.jsx`).

---

## 🛠️ Tech Stack

| Layer | Technology | Role |
|---|---|---|
| **Framework** | React 19 + Vite 8 | Fast SPA & component architecture |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Design tokens, Liquid Glass utilities, responsive grids |
| **Routing** | React Router DOM v7 | Client-side navigation across Auth, Studio, Chat, Vault & Results |
| **Icons** | Lucide React | Crisp UI & navigation iconography |
| **AI Model** | Google Gemini (`gemini-3.5-flash-lite`) via Vercel Functions | Catalog-locked JSON recommendations (`/api/suggest`) & multimodal vision chat (`/api/chat`); optional OpenRouter fallback |
| **Auth & Database** | Supabase (`@supabase/supabase-js` v2) | Email/password, Google OAuth, OTP password recovery, PostgreSQL + RLS, and `auth_email_status` RPC |
| **Hosting** | Vercel (`vercel.json`) | Static SPA + serverless `/api/*` endpoints |

---

## 🗂️ Project Structure

```
ColorMatch-NG/
├── api/
│   ├── suggest.js                     # POST /api/suggest — catalog-locked OKLab quiz palette recommendation
│   └── chat.js                        # POST /api/chat — catalog-locked multimodal room vision & live camera chat
│
├── supabase/
│   └── schema.sql                     # Idempotent tables, RLS policies, handle_new_user trigger, auth_email_status RPC
│
├── public/
│   ├── apple-touch-icon.png           # 180×180 Apple touch icon on warm alabaster (#F6F3EE)
│   ├── colormatch-icon.png            # 512×512 standalone transparent ColorMatch NG brand icon
│   ├── colormatch-icon.svg            # Scalable standalone ColorMatch NG brand icon SVG
│   ├── favicon-32x32.png              # 32×32 crisp PNG favicon fallback
│   ├── favicon.ico                    # Multi-size 16/32/48 ICO favicon fallback
│   └── favicon.svg                    # Light/dark adaptive BrandMark SVG favicon
│
├── src/
│   ├── assets/
│   │   ├── atelier-auth-backdrop.jpg
│   │   ├── auth-slide-courtyard-villa.jpg
│   │   ├── auth-slide-living-lounge.jpg
│   │   ├── auth-slide-staircase-gallery.jpg
│   │   ├── nigerian-exterior.jpg
│   │   └── nigerian-living-room.jpg
│   │
│   ├── components/
│   │   ├── BottomDock.jsx             # Mobile icon-only liquid-glass bottom dock + New Match FAB
│   │   ├── Button.jsx                 # Terracotta pill CTA button
│   │   ├── BuyMeAMalt.jsx             # Custom malt bottle SVG & Profile page creator support card
│   │   ├── MatchiMark.jsx             # Matte fanned paint-swatch emblem for Matchi AI
│   │   ├── Navbar.jsx                 # Top liquid-glass capsule navbar (BrandLockup + desktop pure-flex links)
│   │   ├── ProgressBar.jsx            # 6-step segmented quiz indicator
│   │   └── QuizActionBar.jsx          # Desktop studio footer bar + mobile floating '>' orb
│   │
│   ├── context/
│   │   ├── AuthContext.jsx            # Supabase session, profile sync, email status RPC & OTP recovery helpers
│   │   ├── NavbarContext.jsx          # Per-screen top navbar slot configuration
│   │   └── QuizContext.jsx            # Guided studio state management
│   │
│   ├── data/
│   │   ├── colors.js                  # 70 verified Finecoat & Prestige paint codes with LRV & undertone
│   │   └── map.js                     # Space/mapping helpers
│   │
│   ├── hooks/
│   │   └── useQuiz.js                 # Quiz navigation hook
│   │
│   ├── lib/
│   │   └── supabase.js                # Configured Supabase client + isSupabaseConfigured flag
│   │
│   ├── screens/
│   │   ├── Auth.jsx                   # Progressive email-first 5-step Auth flow + architectural slideshow
│   │   ├── Loading.jsx                # Animated palette mixing screen + auto-save trigger
│   │   ├── NotFound.jsx               # 404 fallback screen
│   │   ├── Profile.jsx                # Account settings, auto-save toggle & JSON export
│   │   ├── Results.jsx                # Mixing slip, saved toggle, PNG card export & shop locator
│   │   ├── RoomChat.jsx               # Matchi AI live camera + photo chat workspace
│   │   ├── SavedPalettes.jsx          # Cloud / local palette vault with room filters & KPI strip
│   │   └── Welcome.jsx                # Studio welcome showcase view
│   │
│   ├── steps/
│   │   ├── Step1Room.jsx              # Step 1: Room or Exterior choice (+ quiet Ask Matchi AI link)
│   │   ├── Exterior.jsx               # Step 1B: Exterior zone selector
│   │   ├── Step2WhoIsIt.jsx           # Step 2: Room occupant profile
│   │   ├── Step3ColorInMind.jsx       # Step 3: Paint chart search, custom mood, or AI choice
│   │   ├── Step4Matching.jsx          # Step 4: Existing element matching via default Nigerian chart
│   │   ├── Step5PaintType.jsx         # Step 5: Emulsion / Satin / Texcoat / Gloss
│   │   └── Step6Concerns.jsx          # Step 6: Practical room/weather concerns
│   │
│   ├── utils/
│   │   ├── buildPrompt.js             # Delegates to shared OKLab quiz prompt & ranking builder
│   │   ├── chatService.js             # Client image compression, room pixel analysis & /api/chat client
│   │   ├── colorEngine.js             # Pure-JS OKLab/LRV color-science & catalog-locking engine
│   │   ├── generateResultCardImage.js # Exports shareable PNG shopkeeper mixing slip
│   │   ├── getColorSuggestion.js      # Calls /api/suggest with local fallback & model normalization
│   │   └── matchesService.js          # LocalStorage + Supabase CRUD and guest-to-user sync
│   │
│   ├── App.jsx                        # Router setup (/, /auth, /chat, /saved, /profile, /step*, /results)
│   ├── Layout.jsx                     # Pinned navbar + progress bar + viewport outlet shell
│   ├── index.css                      # Tailwind v4 theme tokens, Liquid Glass & typography utilities
│   └── main.jsx
│
├── .env.example                       # Environment variable template
├── vercel.json                        # API & SPA rewrite configuration
└── package.json
```

---

## 🎨 Design System ("The Earthen Digital Atelier")

Defined in [`src/index.css`](src/index.css) and loaded in [`index.html`](index.html):

- **Primary (Terracotta):** `#B24A03` (`#D96518` bright highlight, `#F9E8DB` soft tint)
- **Secondary (Forest Green):** `#1E4D3B` (`#E0EFE8` light tint)
- **Surfaces:** `#F6F3EE` warm alabaster canvas, `#FFFFFF` cards, `#EFEAE2` alternate surface, `#E5DDD2` subtle border
- **Ink Typography:** `#171615` primary ink, `#625C56` muted copy, `#968E85` soft metadata (never pure `#000000`)
- **Type Stack:** `Satoshi` (titles), `Bricolage Grotesque` (brand accent), `Manrope` (numerals/codes), `Geist` (body), `Poppins` (headings/tabs), `Montserrat` (buttons/eyebrows)
- **Liquid Glass & Ergonomics:** Translucent frosted navigation capsules (`liquid-glass-nav`, `liquid-glass-dock`, `smoked-glass-sheet`), `>=16px` mobile form inputs to block iOS Safari auto-zoom, and full `prefers-reduced-motion` support.

---

## 🧩 User Flows & Serverless APIs

```
Auth (/) — Email-First Flow
  email ──Continue──▶ password ──Continue──▶ /saved (Color Vault)
                          │
                          ├── unregistered ('none')   ──▶ create (Full Name + pre-filled Password)
                          ├── Google-only ('oauth')   ──▶ Continue with Google button
                          ├── wrong password          ──▶ "Forgot password?" ──▶ reset (OTP code) ──▶ password
                          └── "Can't access email?"   ──▶ help (profile reminder + prefilled support)

Studio & Vision Paths
  Guest / Signed-In ──▶ /step1-room ──▶ (6-step guided quiz) ──▶ /loading ──▶ /results (Mixing Slip + PNG)
                   └──▶ /chat (Matchi AI live camera / photo chat) ──▶ /results or Save inline
```

### API Endpoints
- **`POST /api/suggest`** ([`api/suggest.js`](api/suggest.js)) — Ranks top catalog candidates via OKLab/LRV color math, locks Gemini output to candidate IDs via strict JSON schema enums, and hydrates verified codes/shop notes server-side.
- **`POST /api/chat`** ([`api/chat.js`](api/chat.js)) — Accepts conversation history, base64 JPEG room photos/camera frames, and measured pixel surface brightness/colors, returning `{ reply, recommendation }` locked strictly to verified Finecoat & Prestige codes.

---

## 🖌️ Paint Types Covered

| Type | Description | Common Use |
|---|---|---|
| **Emulsion** | Standard flat architectural matte paint | Bedrooms, ceilings, general interior walls |
| **Satin** | Silky, scrub-resistant sheen without heat buildup | Family homes with kids, kitchens, hallways |
| **Texcoat** | Heavy textured, UV- and rain-resistant coat | Exterior facades, compound fences & gates |
| **Gloss** | High-shine durable enamel | Doors, window trims, metal gates, classrooms |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 20+** and **npm**
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)
- A **Supabase project** ([supabase.com](https://supabase.com)) for accounts, OAuth, and cloud palette syncing

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/Ayotheg/ColorMatch-NG.git
cd ColorMatch-NG

# 2. Install dependencies
npm install

# 3. Copy the environment template
cp .env.example .env

# 4. Run frontend dev server
npm run dev
# Or run with Vercel CLI to serve /api/suggest and /api/chat locally:
# vercel dev
```

### Environment Variables

See [`.env.example`](.env.example):

```env
# ─── CLIENT (Public, safe for browser with VITE_ prefix) ──────────────────────
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_your_key_here

# ─── SERVER-SIDE ONLY (Keep out of client bundles; mark Sensitive on Vercel) ───
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
OPENROUTER_API_KEY=

# ─── LOCAL VITE DEV FALLBACK (only when running `npm run dev` without Vercel) ─
# VITE_GEMINI_API_KEY=
```

> ⚠️ **Never commit `.env`.** Keep `GEMINI_API_KEY` and `OPENROUTER_API_KEY` without a `VITE_` prefix in production so secrets never ship to the browser.

### Supabase Database & Auth Setup

1. Open your Supabase dashboard → **SQL Editor**.
2. Paste and run [`supabase/schema.sql`](supabase/schema.sql) (idempotent — safe to re-run safely without `ERROR: 42710`). This sets up:
   - `public.profiles` and `public.color_matches` tables with strict **Row-Level Security (RLS)** policies.
   - `public.handle_new_user()` trigger to auto-create profile rows on sign-up.
   - `public.auth_email_status(p_email text)` `SECURITY DEFINER` RPC (granted to `anon` and `authenticated`) so the email-first auth flow can distinguish unregistered emails (`'none'`), password accounts (`'password'`), and Google-only accounts (`'oauth'`).
3. Under **Authentication → Providers**, enable Email and (optionally) **Google** with your redirect URL pointing to `https://your-domain.com/saved`.
4. Ensure your **Reset Password** email template includes `{{ .Token }}` so users receive the 6-digit OTP code for the in-card reset step.

---

## 📦 Deployment (Vercel)

[`vercel.json`](vercel.json) routes `/api/*` to serverless functions and falls back all SPA paths to `/index.html`:

1. Import `Ayotheg/ColorMatch-NG` on [vercel.com](https://vercel.com) (or run `vercel`).
2. Add environment variables in **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY` *(Sensitive — no `VITE_` prefix)*
   - `GEMINI_MODEL=gemini-3.5-flash-lite`
3. Deploy — `npm run build` outputs the Vite bundle while Vercel deploys `/api/suggest` and `/api/chat`.

---

## 🗺️ Roadmap

- [x] Earthen Digital Atelier & Liquid Glass responsive UI (Mobile + Desktop Bento grids)
- [x] 6-step Context-Aware Color Studio (`/step1-room` → `/step6-concerns` + `/exterior`)
- [x] Finecoat / Shield Nigerian Paint Chart catalog & Shopkeeper PNG Mixing Slip (`/results`)
- [x] Google Gemini (`gemini-3.5-flash-lite`) serverless endpoints (`/api/suggest`, `/api/chat`)
- [x] Matchi AI Room Vision & Live Camera Chat (`/chat`)
- [x] Supabase Cloud Color Vault, Profile settings & guest-to-account sync (`/saved`, `/profile`)
- [x] Unified progressive email-first authentication with OTP recovery & architectural slideshow (`/`)
- [ ] Optional rate-limiting / usage guardrails for AI Room Chat (`/api/chat`)
- [ ] Direct WhatsApp share sheet integration from Mixing Slip
- [ ] Multi-shop custom inventory & branch catalogs

---

## 🙏 Credits & License

- Built by [@ayotheg](https://buymeamalt.com/@ayotheg) — enjoy ColorMatch NG? [Buy me a malt](https://buymeamalt.com/@ayotheg)
- Paint catalog mapped from **Finecoat / Shield** Nigerian paint ranges
- Multimodal AI inference powered by **Google Gemini** (`gemini-3.5-flash-lite`), with optional OpenRouter support
- Auth & persistence powered by **Supabase**
- Released under the **MIT License** — feel free to fork and adapt for your own paint shop.

---

> _"Your Vision. Perfectly Mixed."_
