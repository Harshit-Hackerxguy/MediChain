# MediChain

**MediChain** is a lightweight front-end prototype for a healthcare supply-chain and emergency coordination platform. It combines an AI-like helper, hospital/doctor listings, inventory & bed management, and a small admin portal to manage resources.

---

# List of contents

1. Project overview
2. Key features
3. Tech stack
4. File map / folder structure
5. How it works (frontend ↔ backend contract)
6. Quick start (run the frontend + backend)
7. API endpoints (expected requests / responses)
8. Notes on auth & admin UX
9. Development tips & tests
10. Contributing, license & contact

---

# 1. Project overview

MediChain aims to make healthcare logistics more transparent by giving patients, hospitals and suppliers a single interface to:

* Browse hospitals, doctors and emergency contacts
* See and manage bed availability and inventory
* Provide an admin portal to update beds and inventory
* Offer a simple AI helper for queries (local rule-based responses)

The UI and client logic are implemented as static files (HTML/JS) that fetch from a REST backend (expected at `http://localhost:5000/api`). See the front-end app code in `app.js`.&#x20;

---

# 2. Key features

* Landing / patient / hospital views with dynamic content populated from backend data (hospitals, doctors, pharmacies, inventory, suppliers, organ donors, emergency contacts).&#x20;
* Admin portal to:

  * Update bed counts for hospitals
  * Add and remove inventory items
  * View inventory table with status and supplier info. &#x20;
* Login page with role-based redirect (stores JWT token and `userRole` in `localStorage`).&#x20;
* Simple local “AI chat” helper that responds from a rule table in the front-end (no remote LLM required).&#x20;

---

# 3. Tech stack

* Frontend: HTML, vanilla JavaScript (single-page-ish behavior via `app.js`), Tailwind used on login page. &#x20;
* Admin logic: `admin.js` handles fetching and posting to backend endpoints, and stores auth token & role in `localStorage`.&#x20;
* Backend: **not included** — frontend expects API endpoints under `http://localhost:5000/api`. The README below includes a mock backend recipe.

---

# 4. File map / folder structure

Files that were provided in the project bundle:

* `updated-index.html` (landing / main UI) — (referenced by other pages via links).
* `about.html` — project/about content & mission.&#x20;
* `contact.html` — contact form + supplier directory.&#x20;
* `login.html` — login UI (stores token + role in localStorage).&#x20;
* `admin.html` — admin portal UI for beds & inventory.&#x20;
* `app.js` — main frontend application and data population logic.&#x20;
* `admin.js` — admin page logic (fetch/post, auth guard, UI updates).&#x20;
  
---

# 5. How it works (frontend ↔ backend contract)

## Base URL

Frontend expects a base API URL:

```
http://localhost:5000/api
```

This is set in both `app.js` and `admin.js`. &#x20;

## Expected resources

The front-end will attempt to fetch these endpoints (GET) to populate the UI:

* `/hospitals` → list of hospitals (id, name, address, beds\_available, beds\_total, icu\_beds, rating, wait\_time, specialists\[], distance, etc.).&#x20;
* `/doctors` → doctors list (id, name, specialty, hospital, rating, available, next\_slot, experience).&#x20;
* `/pharmacies`, `/suppliers`, `/emergency_contacts`, `/inventory`, `/organ_donors` → corresponding arrays used to populate UI.&#x20;

### Admin actions (POST)

From `admin.js`:

* `POST /beds/update` with `{ hospitalId, availableBeds }` — update hospital bed count.&#x20;
* `POST /inventory/add` with `{ item, category, current_stock, min_threshold, supplier }` — add inventory item.&#x20;
* `POST /inventory/delete` with `{ id }` — delete inventory item.&#x20;

### Login

* `POST /login` with `{ email, password }` — login endpoint expected to return `{ success, message, token, role }`. `login.html` stores `authToken` and `userRole` in `localStorage` and redirects based on role.&#x20;

---

# 6. Quick start (frontend + backend)

Serve frontend locally (static)

From the project root (where the HTML/JS files are):

```bash
# Python 3 simple server (serves files at http://localhost:8000)
python -m http.server 8000
# Open http://localhost:8000/login.html or your updated-index.html in a browser
```

---

# 7. API: requests & payloads

> Note: `admin.js` sends `Authorization: Bearer <token>` headers.&#x20;

**Login**

```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{ "email": "supplier@example.com", "password": "adminpassword" }'
# -> { success:true, message:"...", token:"abc", role:"admin" }
```

**Update beds**

```bash
curl -X POST http://localhost:5000/api/beds/update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{ "hospitalId": 1, "availableBeds": 50 }'
```

**Add inventory**

```bash
curl -X POST http://localhost:5000/api/inventory/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{ "item":"Syringe", "category":"Consumable", "current_stock":200, "min_threshold":50, "supplier":"PharmaCorp" }'
```

**Delete inventory**

```bash
curl -X POST http://localhost:5000/api/inventory/delete \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{ "id": 5 }'
```

---

# 8. Contributing, license & contact

* This README assumes the project is a prototype. To contribute: fork, add a proper backend (Express / Flask / Django), add authentication & role-based security, persist to a DB and add tests.
* For questions about the frontend files (`app.js`, `admin.js`, `login.html`, etc.) you can inspect:

  * `app.js` (main UI logic).&#x20;
  * `admin.js` (admin portal logic).&#x20;
  * `admin.html` (admin UI).&#x20;
  * `about.html` / `contact.html` (static pages). &#x20;

---
