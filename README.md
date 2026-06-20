# SkyTrack — Full-Stack Weather App

**Built by Mahi Joshi** | PM Accelerator Technical Assessment (Full-Stack)

---

## What This App Does

SkyTrack is a full-stack weather application that lets users look up real-time weather conditions and forecasts for any location, then save, manage, and export those records from a persistent database.

I built this to cover both **Tech Assessment #1 (Frontend)** and **Tech Assessment #2 (Backend/Full-Stack)**.

---

## Features

### Frontend (Assessment #1)
- Search by **city name**, **zip/postal code**, or **GPS coordinates**
- **Current location** detection via browser geolocation
- **Current weather** — temperature, feels like, humidity, wind speed, pressure, visibility, cloud cover, sunrise/sunset
- **5-day forecast** — daily high/low, conditions, humidity, wind
- **Error handling** — friendly messages for invalid locations, API failures, denied location access
- Fully **mobile responsive** across all screen sizes

### Backend / Database (Assessment #2)
- **CREATE** — Save weather records with a date range and notes into Supabase (PostgreSQL)
- **READ** — View all saved records, filter by location
- **UPDATE** — Inline edit notes on any record
- **DELETE** — Delete individual records or bulk-delete selected ones
- **Statistics** — Average/min/max temperature, humidity, wind speed across records
- **Data Export** — Download records as JSON, CSV, XML, Markdown, or PDF

### API Integrations (Assessment 2.2)
- **OpenWeatherMap API** — Real-time weather data, current conditions, and 5-day hourly forecast
- **Browser Geolocation API** — Native GPS-based location detection, no API key required
- **Supabase REST API** — Auto-generated from the PostgreSQL schema, handles all CRUD operations

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React 18 |
| Styling | Vanilla CSS (glassmorphism dark mode) |
| Database | Supabase (PostgreSQL) |
| Weather API | OpenWeatherMap |
| Icons | Font Awesome 6 |
| Font | Outfit (Google Fonts) |

---

## How to Run Locally

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_WEATHER_API_KEY=your_openweathermap_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_KEY=your_supabase_anon_key
```

Get a free API key at [openweathermap.org](https://openweathermap.org/api)  
Get Supabase credentials at [supabase.com](https://supabase.com)

### 4. Set up the Supabase database

In your Supabase project, go to **SQL Editor** and run the schema found in `database/schema.sql` (or paste the `CREATE TABLE weather_records` statement). This creates the table with full RLS policies.

### 5. Start the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
├── app/
│   ├── page.js              # Main weather search page
│   ├── layout.js            # Root layout with fonts and FA icons
│   ├── globals.css          # Global design system
│   └── database/
│       └── page.js          # Database management page
├── components/
│   ├── LocationSearch.js    # Search input with city/zip/coordinates tabs
│   ├── CurrentWeather.js    # Weather details card
│   ├── ForecastDisplay.js   # 5-day forecast grid
│   └── ErrorMessage.js      # Error display
├── utils/
│   ├── apiClient.js         # Supabase CRUD operations
│   ├── weatherApi.js        # OpenWeatherMap API calls
│   └── weatherIcons.js      # Weather icon mapping
└── .env.local               # Environment variables (not committed)
```

---

## Assessment Requirements Covered

| Requirement | Status |
|-------------|--------|
| City / zip / coordinates / GPS search | ✅ |
| Current weather display | ✅ |
| Current location detection | ✅ |
| 5-day forecast | ✅ |
| Error handling | ✅ |
| Mobile responsive | ✅ |
| CREATE (save to database) | ✅ |
| READ (view all records) | ✅ |
| UPDATE (edit notes inline) | ✅ |
| DELETE (single + bulk) | ✅ |
| Date range with validation | ✅ |
| Statistics view | ✅ |
| OpenWeatherMap API integration | ✅ |
| Browser Geolocation API | ✅ |
| Export JSON / CSV / XML / Markdown / PDF | ✅ |

---

## About PM Accelerator

Product Manager Accelerator is the #1 PM career launch platform helping aspiring and experienced product managers break into top tech companies. Through structured mentorship, real-world projects, and a global community, PMA accelerates careers across all stages — from your first PM role to Director level.

LinkedIn: [Product Manager Accelerator](https://www.linkedin.com/company/pm-accelerator/)
