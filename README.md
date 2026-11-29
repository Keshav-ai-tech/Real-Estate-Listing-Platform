<div align="center">

# 🏛️ ESTATE
### Ultra-Luxury Real Estate & Private Client Advisory Portal

[![React 19](https://img.shields.io/badge/React-19.0.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.1.5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-4.18-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas_Cloud-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![OWASP Hardened](https://img.shields.io/badge/OWASP-12_Pillars_Hardened-006C6A?style=for-the-badge&logo=security&logoColor=white)](#-security--owasp-hardening)
[![TDD Tests](https://img.shields.io/badge/TDD_Tests-60%2F60_Passing-10b981?style=for-the-badge&logo=checkmarx&logoColor=white)](#-test-driven-development-tdd-verification)

<p align="center">
  <em>An elegant, modern full-stack web platform connecting discerning property buyers with verified luxury real estate brokers worldwide. Featuring real-time map search, instant global currency conversion, and an executive administration console.</em>
</p>

[🎬 Watch Demo](#-project-overview-video) • [Quick Overview](#-simple-overview-what-is-estate) • [Key Features](#-key-features) • [Tech Stack](#-technology-stack) • [Getting Started](#-getting-started) • [API Reference](#-core-rest-api-endpoints)

---

</div>

## 🎬 Platform Overview Video

<div align="center">
  <video src="https://github.com/Keshav-ai-tech/Real-Estate-Listing-Platform/blob/main/brag.mp4" controls width="100%" poster="brag.jpg" style="max-width: 850px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15);">
    <source src="https://github.com/Keshav-ai-tech/Real-Estate-Listing-Platform/blob/main/brag.mp4" type="video/mp4">
    <source src="brag.mp4" type="video/mp4">
    Your browser does not support the video tag.
  </video>
  <br/>
  <a href="https://github.com/Keshav-ai-tech/Real-Estate-Listing-Platform/blob/main/brag.mp4">
    <img src="brag.jpg" alt="Click to Watch ESTATE Platform Overview Video" width="100%" style="max-width: 850px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15);" />
  </a>
  <p>
    <em>▶ <strong><a href="https://github.com/Keshav-ai-tech/Real-Estate-Listing-Platform/blob/main/brag.mp4">Click to play video on GitHub Player (No Download)</a></strong> • <strong><a href="https://real-estate-listing-platform-five.vercel.app/brag.mp4" target="_blank">Watch on Web</a></strong></em>
  </p>
</div>

---

## 💡 Simple Overview: What is ESTATE?

**ESTATE** is an online luxury real estate portal designed to make discovering, valuing, and acquiring prime residences straightforward and enjoyable for everyone:

```
    👥 Prospective Buyers                 🤝 Verified Agents                   👑 Site Managers
    Explore homes on maps,             List luxury properties &           Approve brokers, monitor
   convert prices, save favorites       receive client leads               leads & manage the catalog
           │                                    │                                    │
           ▼                                    ▼                                    ▼
    ┌────────────────────────────────────────────────────────────────────────────────────────┐
    │                       ESTATE LUXURY WEB PLATFORM (MERN)                                │
    │   Interactive Map Search  •  Multi-Currency Engine  •  Executive Admin Console         │
    └────────────────────────────────────────────────────────────────────────────────────────┘
```

### Who is this platform for?

* **🏡 For Home Buyers & Renters**:
  * Browse prime villas, waterfront estates, and penthouses with high-resolution photo galleries.
  * Search visually on an **interactive map** that updates as you pan and zoom.
  * Switch prices instantly between **Indian Rupees (Lakhs & Crores)**, **US Dollars ($)**, **Euros (€)**, **Pounds (£)**, and **AED**.
  * Bookmark your favorite residences and contact brokers directly through a simple inquiry form.

* **🤝 For Real Estate Agents & Brokers**:
  * Create an accredited broker profile with official regulatory license numbers (RERA, DRE, etc.).
  * Share official links: personal website, portfolio, and social media channels (Instagram, X / Twitter, LinkedIn).
  * Publish and manage listings directly from a private agent workspace.

* **⚡ For Platform Administrators**:
  * Oversee platform operations from an **Executive Admin Command Center**.
  * Review, verify, or suspend broker registrations.
  * Track buyer inquiries and manage public platform branding (phone, email, office hours) live.

---

## ✨ Key Features

### 1. Interactive Geospatial Map Search
* **Split-View Map & Catalog**: Explore listings side-by-side with a real-time interactive Leaflet map.
* **Custom Price Badges**: Markers display accurate prices in your selected currency (e.g., `₹12.5 Cr` or `$14.2M`) without text clipping.
* **Easy Filtering**: Filter by buying vs. renting, property type (Villa, Penthouse, Waterfront Estate), bedroom count, and city.

### 2. Multi-Currency Valuation Engine
* Seamlessly switches prices across **7 global currencies**:
  * **INR (₹)** — Formats intelligently into **Lakhs** and **Crores** (e.g., `₹2.5 Cr` or `₹85 L`).
  * **USD ($)** — Reference baseline currency.
  * **EUR (€)**, **GBP (£)**, **AED (AED)**, **CAD (CA$)**, and **AUD (AU$)**.
* Remembers your currency preference across sessions automatically.

### 3. Agent Public Profiles & Social Presence
* Dedicated public showcase page for each accredited real estate advisor (`/agents/:id`).
* Verified links for the broker's **website**, **portfolio**, and direct **social media** handles (Instagram, X / Twitter, LinkedIn).
* Instant inquiry form routing questions straight to the representing agent.

### 4. Admin Command Center (`/admin`)
* **Dedicated Operations Hub**: Isolated, distraction-free administration dashboard.
* **Telemetry & KPI Cards**: Real-time counters for active listings, pending broker approvals, and client inquiries.
* **1-Click Moderation**: Approve or decline new agent applications, toggle listing status, and review the VIP Private Client Registry.

---

## 🛠️ Technology Stack

| Layer | Technologies Used | What It Does |
| :--- | :--- | :--- |
| **Frontend** | **React 19**, **Vite 8**, **React Router 6** | Fast, responsive single-page application with sub-second page loads. |
| **Maps & Media** | **Leaflet**, **React-Leaflet**, **Lucide Icons** | Interactive GPS map tiles, custom pins, and crisp iconography. |
| **State Management**| **React Context API** | Global state for Authentication, Currency conversion, and Favorites. |
| **Backend API** | **Node.js 18+**, **Express.js 4** | Secure RESTful API powering property searches and user management. |
| **Database** | **MongoDB Atlas** (Cloud) & **Mongoose ODM** | Scalable NoSQL cloud database storing properties, users, and inquiries. |
| **Security** | **JWT**, **bcryptjs**, **Helmet**, **Rate-Limiter** | Industrial-grade data protection, password hashing, and attack defense. |

---

## 🛡️ Security & OWASP Hardening

The application is engineered according to **OWASP Top 10** industry standards to protect user privacy and prevent common web attacks:

* **NoSQL & SQL Injection Defense**: All user inputs and query parameters are strictly type-checked and sanitized.
* **Data Ownership Verification (BOLA / IDOR)**: Only the agent who created a listing (or an administrator) can edit or delete it.
* **Safe External Links**: All outward-facing links use `rel="noopener noreferrer"` and `target="_blank"` to protect against reverse tabnabbing.
* **Malicious Protocol Defense**: Web addresses are verified to use only `http://` or `https://`—neutralizing dangerous `javascript:` or `data:` payloads.
* **Server-Side Request Forgery (SSRF) Defense**: Remote URLs targeting internal network addresses (such as `localhost` or cloud metadata `169.254.169.254`) are strictly blocked.
* **Account-Level Rate Limiting**: Protects login and registration endpoints against brute-force password guessing.
* **Clean Error Handling**: Detailed server crash traces are masked in production so sensitive configuration details are never leaked.

---

## 🚀 Getting Started

Follow these simple steps to run ESTATE locally on your computer:

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (Version 18 or higher)
* [Git](https://git-scm.com/)

### 2. Installation
Clone the repository and install dependencies:
```bash
# Clone the repository
git clone https://github.com/your-username/estate.git
cd estate

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 3. Environment Setup
Configure your environment variables in a private `.env` file located in `server/` (e.g., database connection string `MONGO_URI`, authentication secret `JWT_SECRET`, token expiry `JWT_EXPIRES_IN`, and application port `PORT`).

> [!NOTE]
> For security, privacy, and discretion, credentials, keys, and private configuration values are kept confidential and are never committed to public repositories.

### 4. Seed Sample Data (Optional)
Populate your database with curated luxury residences and accredited demo brokers:
```bash
node server/seed.js
```

### 5. Launch the Platform
Start both the backend server and frontend client:

```bash
# Terminal 1: Backend Server (runs on http://localhost:5001)
cd server
npm run dev

# Terminal 2: Frontend Client (runs on http://localhost:5173)
npm run dev
```

Open your browser and navigate to **`http://localhost:5173`**.

---

## 🔌 Core REST API Endpoints

| Method | Endpoint | Access | What it Does |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/properties` | Public | Search and filter residences by price, city, beds, and type. |
| `GET` | `/api/properties/:id` | Public | Retrieve full specifications, photos, and agent contact info. |
| `POST` | `/api/properties` | Agent/Admin | Publish a new luxury residence listing. |
| `PUT` | `/api/properties/:id` | Agent/Admin | Update an existing property listing. |
| `DELETE`| `/api/properties/:id`| Agent/Admin | Remove a property listing. |
| `GET` | `/api/agents` | Public | List verified luxury real estate brokers. |
| `GET` | `/api/agents/:id` | Public | View an agent's bio, active listings, and social media channels. |
| `POST` | `/api/auth/register` | Public | Create a new Buyer or Certified Agent account. |
| `POST` | `/api/auth/login` | Public | Sign in securely and receive a JWT token. |
| `POST` | `/api/inquiries` | Public | Send a viewing inquiry directly to a property's agent. |
| `GET` | `/api/admin/stats` | Admin | Retrieve live system telemetry and KPI counts. |
| `PUT` | `/api/admin/agents/:id/status` | Admin | Approve, reject, or suspend broker credentials. |

---

## 🧪 Test-Driven Development (TDD) Verification

The project is backed by a comprehensive automated test suite enforcing a strict **Red-Green-Refactor** workflow:

```bash
# Run all unit and security test suites
npm test
```

### Test Coverage Highlights:
* **`agent_social_links.test.js`**: Validates URL protocol safety (`https://` only), handle expansion, and SSRF prevention.
* **`currency.test.js`**: Validates conversion accuracy across 7 currencies and Indian number formatting (`Cr` / `L`).
* **`advanced_security.test.js`**: Verifies brute-force rate limiters, token invalidation on password reset, and query caps.
* **`apiFeatures.test.js`**: Verifies text search sanitization and pagination boundaries.
* **`sitemap_readme.test.js`**: Verifies XML sitemap schema and complete documentation standards.

```text
✔ 60 tests passed across 21 suites (100% Green, 0 failures)
```

---

## 📜 License & Discretion

Distributed under the **MIT License**. High-net-worth client inquiries and off-market transactions are treated with professional discretion.

<div align="center">
  <sub>Built with precision for the international luxury real estate market. &copy; 2026 ESTATE. All rights reserved.</sub>
</div>
