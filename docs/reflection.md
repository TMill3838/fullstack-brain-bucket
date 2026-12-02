# Reflection - Tylan Miller

## Evidence Links
* **Commits:** [Main Branch Commit History](https://github.com/TMill3838/fullstack-brain-bucket/commits/main)
* **Issues & PRs:** [Assigned Issues](https://github.com/TMill3838/fullstack-brain-bucket/issues) | [Pull Requests](https://github.com/TMill3838/fullstack-brain-bucket/pulls?q=author%3ATMill3838)
* **Project Artifacts:** [`docs/india.md`](https://github.com/TMill3838/fullstack-brain-bucket/blob/main/docs/india.md) | [`docs/juliett.md`](https://github.com/TMill3838/fullstack-brain-bucket/blob/main/docs/juliett.md) | [`docs/kilo.md`](https://github.com/TMill3838/fullstack-brain-bucket/blob/main/docs/kilo.md)
* **Production:** [Live Production App](https://tylan.barrycumbie.com/)

---

## 1. My Contribution 
As the sole developer on this project, I designed, built, and deployed the full-stack **Transformers Collection Archive** (evolving from my earlier *Decepticon Database* project in preivous class and following steps and documentation from CIS-486 Class). I modified the Express/MongoDB API (`server/mongo.js`), the faction-neutral gallery (`public/hotel.html`), the Curator Admin Portal (`public/admin.html`), the per-figure JSON image viewer (`public/figure.html`), and the GitHub Actions deployment pipeline to GCP.

## 3. Challenge + Response 
* **Challenge:** Opening a figure's `.json` file directly displayed raw text instead of images, storing raw Base64 strings inside `.json` files made them unreadable, and gallery photo updates initially overwrote the main card's Title Image.
* **Response:** I built `public/figure.html` to fetch each figure's JSON and render its `photos[]` array as visual `<img>` tiles, decoded uploaded images onto disk in `public/uploads/` with clean relative paths, and decoupled `image` (Title Image) from `photos[]` (JSON gallery) with independent add/delete controls in `admin.html`.

## 4. Decision + Judgment 
I chose a hybrid MongoDB + per-figure `.json` file architecture instead of relying solely on MongoDB or adding external cloud storage APIs. MongoDB handles fast querying and unique IDs, while automatically synced `.json` files in `public/figures/` give each figure a portable, human-readable data endpoint that automatically updates its filename whenever I rename a figure's title in the Admin Portal.

## 5. Experience + Reflection 
Scaling a single-faction CRUD prototype into a multi-faction collection archive showed me how small schema changes ripple across backend routes, file storage, and UI forms. Breaking work into milestones and testing each CRUD and file-delete path end-to-end prevented broken links in production. If starting over, I would lock in standardized field names (`series` vs. `era`) early and add session authentication before building the admin UI. The setup was certainly a challenge for me figuring out how exactly I wanted the images displayed. I am glad I decided to utilize json because it stores files much more neatly. I am a little disapointed I never got to implement a login section.

---

#AI 
* **What I used it for:** I utlized AI to help me figure out how to implement uploading and structuring photos along with tips to displpay `.json` files so it would not be raw data.
* **What it did well:** AI was good at explaining what steps I should take to implement certain data such as `.json` files and structure the layout of the sight.
* **What it did wrong:** The AI was not good at understanding the structure of the database.
* **How I evaluated it:** I checked to make sure the files were uploading correctly along with updating renaming and deleting and inspected all `.json` generations.
* **What I changed:** Decoupled `image` from `photos[]` across `mongo.js`, `admin.html`, `hotel.html`, and `figure.html`, fixed stylesheet paths.

---

## Resume & Interview Ready

* **Resume Bullet:**
  > Engineered and deployed *Transformers Collection Archive*, a full-stack Node.js, Express, and MongoDB web application featuring multi-photo file uploads, automated per-figure JSON file generation, and dynamic faction filtering on Google Cloud Platform.

* **30-Second Interview Explanation:**
  > "I built a full-stack web application to catalog and showcase my personal Transformers figure collection. Using Node.js, Express, and MongoDB, I created a public gallery with faction filtering alongside an admin portal where I can upload cover photos, attach multiple gallery images, and rename entries. Whenever a figure is added or renamed, the backend automatically generates and syncs a dedicated JSON file for that figure, which a custom viewer page renders into a photo gallery."

* **My Role:**
  > Solo Developer & Product Owner — responsible for product discovery, database schema design, REST API endpoints, frontend UI/UX, file storage logic, and GCP CI/CD deployment.
