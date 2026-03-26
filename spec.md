# Digital Notice Board System

## Current State
Existing project has the Digital Board Voting System already built. This is a new request for a separate Notice Board System to be built as the primary app.

## Requested Changes (Diff)

### Add
- Home page displaying all notices in card format (newest first)
- Admin login page (JWT-style auth)
- Admin dashboard with stats (total notices, by category)
- Add Notice page with title, description, category, date/time, optional image
- Manage Notices page (edit/delete)
- Categories: Exam, Event, Urgent, General
- Search bar to filter notices by keyword
- Category filter tabs
- Image upload support for notices
- Toast notifications when new notice is added
- Real-time auto-refresh of notices

### Modify
N/A — fresh build

### Remove
N/A

## Implementation Plan
1. Select authorization (admin auth) and blob-storage (image uploads) components
2. Generate Motoko backend: notice CRUD, category filtering, image URL storage, admin-only mutations
3. Build React frontend:
   - Dark glassmorphism theme
   - Home (notice board with search + filter)
   - Admin Login
   - Admin Dashboard (stats)
   - Add/Edit Notice (form with image upload)
   - Manage Notices (table with edit/delete)
