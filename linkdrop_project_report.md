# PROJECT REPORT ON
## **LINKDROP: A MODERN BIO-LINK PAGE BUILDER**
### *With Link Scheduling, Email Captures, Dynamic QR Codes, and Real-time Analytics*

---

### **Cover Page Details**
* **Submitted by**: Madhusmita Panda
* **Roll No**: SV2517113
* **Regd. No**: 18013/2024
* **Under the supervision of**: 
  * Mr. Kailash Chandra Nayak (HOD of Computer Science)
  * Mr. Santosh Kumar Raul
  * Mr. Bhagaban Muduli
* **Department**: Department of Computer Science
* **Institution**: Saraswati Degree Vidya Mandir, Neelakantha Nagar, Berhampur
* **Affiliation**: Berhampur University
* **Degree**: Bachelor of Science in Computer Science (B.Sc. CS)
* **Session**: 2024-2027

---

## **CERTIFICATE**

This is to certify that the dissertation entitled **"LinkDrop: A Modern Bio-Link Page Builder"** is the bonafide project work carried out by **Madhusmita Panda**, a student of B.Sc. (CS), Saraswati Degree Vidya Mandir affiliated to Berhampur University, during the year 2024-2027, in partial fulfillment of the requirements for the award of the Degree of Bachelor of Science (Computer Science) and that this project has not formed the basis for the award previously of any degree, diploma, associateship, fellowship, or any other similar title.

**Mr. Kailash Chandra Nayak**  
HOD of Computer Science  

---

## **ACKNOWLEDGEMENTS**

I take this opportunity to express my deepest gratitude to Mr. Kailash Chandra Nayak, Mr. Santosh Kumar Raul, and Mr. Bhagaban Muduli for their continuous supervision, guidance, and encouragement throughout the course of this project.

Special thanks to my academic instructors and peers at Saraswati Degree Vidya Mandir for providing a collaborative and intellectually stimulating environment. Their support and suggestions were instrumental in the successful completion of this project.

**Madhusmita Panda**  

---

## **TABLE OF CONTENTS**

1. **Introduction to LinkDrop**
   * 1.1 Project Overview
   * 1.2 Objectives
   * 1.3 Scope of the Application
   * 1.4 Technology Stack
2. **System Architecture & System Design**
   * 2.1 Three-Tier Architecture
   * 2.2 System Workflow
3. **Core Modules & Implementation**
   * 3.1 Link Customizer & Live Mobile Preview
   * 3.2 Link Scheduling Engine
   * 3.3 Email Subscriber Capture System
   * 3.4 Dynamic QR Code Generator
   * 3.5 Device & Country Analytics Engine
4. **Database Design & API Endpoints**
   * 4.1 Relational Schema & Prisma Data Models
   * 4.2 API Endpoint Architecture
5. **Development Steps & Deployments**
   * 5.1 Step 1: Database Migration to Neon PostgreSQL
   * 5.2 Step 2: Backend Deployment on Render
   * 5.3 Step 3: Frontend Deployment on Netlify
6. **Major Findings & Technical Discoveries**
   * 6.1 Ephemeral vs. Persistent Cloud Databases
   * 6.2 CORS Policy Preflight Controls
7. **Conclusion & Future Scope**

---

### **1. Introduction to LinkDrop**

#### **1.1 Project Overview**
LinkDrop is a modern full-stack bio-link page builder designed to help creators, influencers, and businesses consolidate their digital presence into a single, high-converting landing page. By providing custom themes, link scheduling, dynamic QR code sharing, email capturing, and integrated analytics, LinkDrop moves beyond a basic link list to serve as a complete marketing and audience engagement tool.

#### **1.2 Objectives**
* **Consolidation**: Provide users with a beautiful, unified landing page to house all social links, websites, and newsletter forms.
* **Automation**: Enable creators to schedule links to appear and disappear automatically at set dates and times.
* **Audience Growth**: Embed interactive email capture widgets to collect subscriber emails directly on the bio-link page.
* **Analytical Insights**: Track link clicks, page views, and visitor demographics (device types, referrers, and country origins).
* **Ease of Access**: Generate dynamic, high-resolution QR codes to let offline audiences access the bio-link page instantly.

#### **1.3 Scope of the Application**
LinkDrop is designed as a Software-as-a-Service (SaaS) application targeting the creator economy. Its scope extends to:
* **Personal Branding**: Easily editable themes, backgrounds, and interactive cards.
* **Social Media Optimization**: Optimized for Instagram, TikTok, and YouTube bio links.
* **Offline Marketing**: QR codes ready for printing on business cards, posters, and merchandise.

#### **1.4 Technology Stack**
* **Frontend**: React.js, Vite, Axios, TailwindCSS / Custom CSS (Glassmorphism & dark-mode aesthetics).
* **Backend**: Node.js, Express.js.
* **Database**: PostgreSQL (hosted serverless on Neon.tech), Prisma ORM.
* **Hosting**: Netlify (Frontend CDN), Render (Backend Web Services).

---

### **2. System Architecture & System Design**

#### **2.1 Three-Tier Architecture**
LinkDrop follows a standard Three-Tier web application architecture:
1. **Presentation Layer (Frontend)**: A responsive single-page React application that renders the user dashboard, settings, analytics, and public bio pages.
2. **Application Layer (Backend)**: An Express.js REST API that handles authentication, user session security, link management, email capture logs, and analytics tracking.
3. **Data Layer (Database)**: A PostgreSQL relational database storing user records, page customizer state, scheduled links, click logs, and email subscribers.

#### **2.2 System Workflow**
```
  [ React Client (Netlify) ] 
        │            ▲
   (JSON Request) (JSON Response)
        ▼            │
  [ Express Server (Render) ] ────(Prisma Client)────► [ PostgreSQL DB (Neon) ]
```

---

### **3. Core Modules & Implementation**

#### **3.1 Link Customizer & Live Mobile Preview**
The Link Customizer allows creators to add, edit, and reorder links using interactive cards. The frontend features a **Split-Pane Layout**:
* **Left Panel**: Control options for changing bio information, uploading avatars, selecting color themes (Purple Glow, Cyber Cyan, Neon Pink, Yellow Green, Sunset Orange), and managing links.
* **Right Panel**: A live-updating simulated mobile screen that mirrors exactly how the public landing page looks in real-time, boosting user experience and interface clarity.

#### **3.2 Link Scheduling Engine**
To support temporary campaigns or time-sensitive promotions, users can schedule links:
* Users set an optional `Start Date/Time` and `End Date/Time` for any link.
* The backend automatically filters out inactive or expired links on public bio requests.
* Visual indicators (e.g., "Active", "Scheduled", "Expired" badges) appear on the creator's dashboard.

#### **3.3 Email Subscriber Capture System**
LinkDrop helps creators build their newsletter audiences:
* A newsletter widget can be toggled on the public page.
* Visitors enter their emails, which are securely validated and logged in the database.
* The dashboard features a **Subscribers Panel** where creators can view their email list and export it to a standard CSV file with one click.

#### **3.4 Dynamic QR Code Generator**
Every bio page automatically generates a corresponding QR code:
* The dashboard renders a custom QR code matching the creator's URL using high-quality rendering.
* Creators can download the QR code as a PNG file directly to use in physical print media.

#### **3.5 Device & Country Analytics Engine**
LinkDrop records visitor metrics without violating user privacy:
* **Clicks**: Links clicked are tracked using an analytics endpoint `/api/track/:linkId` which logs the click time, visitor device, referrer, and location.
* **Visual Reports**: The creator's dashboard compiles these logs into clear metrics:
  * **Device Breakdown**: Percentages of Desktop, Mobile, and Tablet users.
  * **Referrer Tracking**: Source origins (e.g., Instagram, YouTube, Direct).
  * **Location Tags**: Flags and country metrics using GeoIP headers or referrer patterns.

---

### **4. Database Design & API Endpoints**

#### **4.1 Relational Schema & Prisma Data Models**
Prisma was selected to manage database schema migrations. The schema definition includes:

```prisma
model User {
  id           String   @id @default(uuid())
  email        String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
  page         Page?
}

model Page {
  id          String       @id @default(uuid())
  userId      String       @unique
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  username    String       @unique
  displayName String       @default("")
  bio         String       @default("")
  avatarUrl   String       @default("")
  theme       String       @default("purple")
  isPublished Boolean      @default(true)
  createdAt   DateTime     @default(now())
  links       Link[]
  clicks      ClickEvent[]
  subscribers Subscriber[]
}

model Link {
  id             String       @id @default(uuid())
  pageId         String
  page           Page         @relation(fields: [pageId], references: [id], onDelete: Cascade)
  title          String
  url            String
  icon           String       @default("🔗")
  sortOrder      Int          @default(0)
  isActive       Boolean      @default(true)
  scheduledStart DateTime?
  scheduledEnd   DateTime?
  createdAt      DateTime     @default(now())
  clicks         ClickEvent[]
}

model ClickEvent {
  id        String   @id @default(uuid())
  linkId    String
  link      Link     @relation(fields: [linkId], references: [id], onDelete: Cascade)
  pageId    String
  page      Page     @relation(fields: [pageId], references: [id], onDelete: Cascade)
  clickedAt DateTime @default(now())
  userAgent String   @default("")
  referrer  String   @default("")
}

model Subscriber {
  id        String   @id @default(uuid())
  pageId    String
  page      Page     @relation(fields: [pageId], references: [id], onDelete: Cascade)
  email     String
  createdAt DateTime @default(now())
}
```

#### **4.2 API Endpoint Architecture**
* **Auth**: `/api/auth/register` (User registration), `/api/auth/login` (User login, issuing JWT).
* **Page**: `/api/page` (Get/update creator page config).
* **Links**: `/api/links` (Create, edit, reorder, delete links).
* **Public**: `/p/:username` (Fetches the public profile, listing only active and scheduled links).
* **Tracking**: `/api/track/:linkId` (Redirects user to link destination while recording analytics).
* **Subscribers**: `/p/:username/subscribe` (Submit visitor email), `/api/page/subscribers` (Fetch CSV/list).

---

### **5. Development Steps & Deployments**

#### **5.1 Step 1: Database Migration to Neon PostgreSQL**
* Configured local `schema.prisma` datasource provider from `"sqlite"` to `"postgresql"`.
* Generated PostgreSQL connection URLs on Neon.tech and added them to `server/.env`.
* Synchronized the database schema by executing `npx prisma db push`.

#### **5.2 Step 2: Backend Deployment on Render**
* Linked the GitHub repository to Render and selected the `/server` directory as the service root.
* Configured the build commands (`npm install`) and start command (`node src/index.js`).
* Added secure environment variables (`DATABASE_URL`, `JWT_SECRET`, `PORT`).

#### **5.3 Step 3: Frontend Deployment on Netlify**
* Connected the GitHub repository to Netlify, selecting the `/client` directory.
* Configured dynamic API routing in `client/src/api/index.js` to automatically redirect production requests to the Render API endpoint.
* Triggered the build with `npm run build` and published the static React app.

---

### **6. Major Findings & Technical Discoveries**

#### **6.1 Ephemeral vs. Persistent Cloud Databases**
During early development, SQLite was used as a lightweight database. However, cloud environments (like Render or Heroku) use ephemeral disk systems, meaning local files like SQLite's `dev.db` are wiped out whenever a server restarts. Transitioning to a serverless cloud PostgreSQL database (Neon) resolved this problem, guaranteeing full database persistence.

#### **6.2 CORS Policy Preflight Controls**
Connecting the Netlify client to the Render server required handling Cross-Origin Resource Sharing (CORS). The Express backend was configured to validate and accept requests containing the `.netlify.app` and `.vercel.app` domains dynamically, allowing cookie credentials and preflight `OPTIONS` requests to clear browser security policies.

---

### **7. Conclusion & Future Scope**

LinkDrop successfully delivers a fully-functional, beautiful, and secure full-stack web application tailored for content creators. By combining a clean front-end interface with serverless database capabilities, it demonstrates modern principles of full-stack engineering, secure authentication, and real-time database management.

**Future Scope**:
* **Custom Domain Mapping**: Allow creators to link their own domains (e.g. `bio.mybrand.com`).
* **Interactive Integrations**: Add direct embeds for Spotify players, YouTube videos, and payment gateways (Stripe/PayPal).
* **Advanced Analytics Charts**: Render monthly trend lines and geographic maps for click rates.
