# KILO — Final Delivery & Handoff

## Quick Links

* **Production App:** [GCP Production]
* **Final Release Tag:** [`v1.0-capstone`]()
* **Source Repository:** [TMill3838/fullstack-brain-bucket](https://github.com/TMill3838/fullstack-brain-bucket)
* **Showcase Gallery (Home):** `/` (`public/hotel.html`)
* **Curator Admin Portal:** `/admin.html` (`public/admin.html`)
* **Individual Reports:** Solo project developed by Tylan Miller — see commit history, [Closed Issues](https://github.com/TMill3838/fullstack-brain-bucket/issues?q=is%3Aissue+is%3Aclosed), and [Milestones](https://github.com/TMill3838/fullstack-brain-bucket/milestones).

---

## Delivered Capabilities

* **Faction-Neutral Public Showcase (`public/hotel.html`):** Displays the collection in a responsive card grid using a dark Cybertronian metallic theme with dynamic faction badges (Autobot, Decepticon, Maximal, Predacon) and instant client-side faction filtering.
* **Dedicated Title Image vs. JSON Gallery Separation:** Each figure maintains a single cover/title image (`image`) for its main showcase card while storing an independent array of additional gallery photos (`photos[]`) inside a dedicated per-figure `.json` file (`/public/figures/<title-slug>-<id>.json`).
* **Visual JSON Photo Gallery Viewer (`public/figure.html`):** Clicking **View Photo Gallery** on any showcase card opens `figure.html?json=...`, which dynamically fetches that figure's `.json` file and renders its photos as enlarged visual image tiles alongside a link to inspect the raw JSON.
* **Full Curator CRUD & Media Management (`public/admin.html`):**
  * **Create:** Add new figures with a Title Image (file upload or URL), multiple JSON gallery photos (file picker or URL), faction, series/era, alt-mode, and optional TFWiki link.
  * **Read:** Live inventory table showing photo counts, direct JSON gallery links, and one-click ID autofill for editing or deleting.
  * **Update:** Rename a figure's title (which automatically renames its `.json` file and cleans up the old filename), replace or delete the Title Image independently, upload additional JSON gallery photos, or delete individual photos from a figure's JSON array.
  * **Delete:** Removes the MongoDB document, its `.json` file, its Title Image, and all associated uploaded photos from disk.

---

## Important Technical Decisions

1. **Hybrid MongoDB + Per-Figure JSON Architecture:** MongoDB (`hotel` database, `items` collection) serves as the primary index for fast querying and CRUD operations, while Node's `fs` module automatically generates and synchronizes a human-readable `.json` file per figure in `public/figures/`. This allows each figure's gallery to be accessed both via the web viewer and as a standalone JSON endpoint.
2. **Disk-Backed Uploads Over Raw Base64 in JSON:** Rather than bloating `.json` files with multi-megabyte Base64 strings, `admin.html` reads selected files via `FileReader` and `server/mongo.js` decodes and saves them as binary image files in `public/uploads/`, storing clean relative paths (`/uploads/...`) in MongoDB and the figure's `.json` file.
3. **Decoupled Cover Image & Gallery Array:** Separating `image` (Title Image) from `photos[]` (JSON Gallery) ensures the main showcase grid maintains consistent framing while letting collectors attach multiple angles, alt-modes, or accessory shots inside each figure's JSON gallery.

---

## What Changed After JULIETT

* **Separated Title Image from JSON Gallery Photos:** Split the single image upload workflow into independent controls for the card's cover image and the figure's multi-photo JSON gallery.
* **Added Per-Figure `.json` File Generation & Title Sync:** Implemented `syncFigureJson()` in `server/mongo.js` so creating or renaming a figure automatically generates or renames its `/figures/<slug>-<id>.json` file.
* **Built `public/figure.html` JSON Image Renderer:** Created a dedicated viewer page that parses a figure's `.json` file and renders its `photos[]` array as visual `<img>` cards rather than raw text.
* **Added Granular Photo Deletion:** Enabled deleting a figure's Title Image or removing individual photos from its JSON gallery directly inside `admin.html` without deleting the entire record.
* **Fixed Static Asset Paths & Field Normalization:** Standardized stylesheet links (`styles.css`) and normalized `series` / `era` fields across seeded and user-created entries.

---

## What I did not get to
* **Login:** Never got around to the admin login portion of the project.

---

## Problems
* **.yaml Problems:** Still could not quite figure out the yaml issues and why it was not working
* **Link to Website:** As of right now the link to the webpage is broken 

---

## CIS 486 Handoff Guide (Developer Takeover)

### What It Does & Who Uses It
* **What It Does:** Full-stack web catalog and photo showcase for personal Transformers action figure collections.
* **Users:**
  * *Curator / Owner:* Uses `admin.html` to upload figures, manage photos, rename titles, and update metadata.
  * *Public Visitors / Collectors:* Uses `hotel.html` and `figure.html` to browse, filter by faction, and view figure photo galleries.

### Architecture & Major Dependencies
* **Runtime & Server:** Node.js (ES Modules `"type": "module"`) + Express `^5.2.1` (`server/mongo.js` listening on port `5500`).
* **Database:** MongoDB Atlas via official `mongodb` Node driver `^7.8.0` (Database: `hotel`, Collection: `items`).
* **Frontend:** Vanilla HTML5, CSS3 (`public/styles.css`), and Fetch API (`public/hotel.html`, `public/admin.html`, `public/figure.html`).
* **Environment Management:** `dotenv` `^17.4.2`.
* **Filesystem Storage:** `public/figures/` (auto-generated per-figure `.json` files) and `public/uploads/` (uploaded binary images).

### Required Environment Variables (DO NOT COMMIT VALUES)
Create a `.env` file inside the `server/` directory containing:
* `MONGO_URI` — MongoDB connection string with read/write access to the `hotel` database.

### Local Setup Instructions
1. Clone the repository and switch to the `server/` directory:
   ```bash
   git clone [https://github.com/TMill3838/fullstack-brain-bucket.git](https://github.com/TMill3838/fullstack-brain-bucket.git)
   cd fullstack-brain-bucket/server
