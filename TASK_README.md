# T5: Search, Multi-Field Filtering, Analytics Charts & Activity Log

**Project:** Megthiran Internship Management Portal (`26T-M2-FSWD-P01`)  
**Snapshot:** Complete cumulative codebase as of Phase **T5**

## What This Task Delivers
- Adds backend Analytics API (`/api/v1/analytics/intern`, `/api/v1/analytics/admin`) with MongoDB aggregations.
- Adds backend Activity Log API (`/api/v1/activities/me`, `/api/v1/activities`) with search, entity, role, and date-range filtering.
- Adds `useDebounce` hook, reusable `FilterBar`, `ActivityFeed`, and Recharts `AnalyticsCharts`.
- Adds `ActivityLogPage` (`/admin/activities`) and upgrades both dashboards with live charts and activity feeds.
- Adds live debounced search and multi-field filters to Applications, Mentors, Tasks, Submissions, and My Tasks.

## How to Run
```powershell
# Terminal 1 (Backend)
cd server
Copy-Item .env.example .env   # set MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed:admin
npm run seed:mentors
npm run dev

# Terminal 2 (Frontend)
cd client
npm install
npm run dev
```
