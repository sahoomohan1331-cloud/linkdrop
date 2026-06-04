import os
import textwrap
from PIL import Image, ImageDraw, ImageFont

# Set up page dimensions
WIDTH, HEIGHT = 1275, 1650
MARGIN = 100
MAX_TEXT_WIDTH = WIDTH - (MARGIN * 2)

# Load fonts
FONT_PATH_REGULAR = "C:/Windows/Fonts/arial.ttf"
FONT_PATH_BOLD = "C:/Windows/Fonts/arialbd.ttf"

try:
    font_title = ImageFont.truetype(FONT_PATH_BOLD, 42)
    font_subtitle = ImageFont.truetype(FONT_PATH_BOLD, 30)
    font_body = ImageFont.truetype(FONT_PATH_REGULAR, 24)
    font_page = ImageFont.truetype(FONT_PATH_REGULAR, 20)
    font_caption = ImageFont.truetype(FONT_PATH_REGULAR, 18)
except IOError:
    font_title = ImageFont.load_default()
    font_subtitle = ImageFont.load_default()
    font_body = ImageFont.load_default()
    font_page = ImageFont.load_default()
    font_caption = ImageFont.load_default()

def wrap_text(text, font, max_width):
    lines = []
    paragraphs = text.split("\n")
    for para in paragraphs:
        if not para.strip():
            lines.append("")
            continue
        words = para.split(" ")
        current_line = []
        for word in words:
            test_line = " ".join(current_line + [word])
            bbox = font.getbbox(test_line)
            w = bbox[2] - bbox[0]
            if w <= max_width:
                current_line.append(word)
            else:
                lines.append(" ".join(current_line))
                current_line = [word]
        if current_line:
            lines.append(" ".join(current_line))
    return lines

def draw_page(page_num, title, subtitle, content_text, show_screenshot=False, screenshot_file="website_screenshot.png", caption=""):
    # Create white canvas
    img = Image.new("RGB", (WIDTH, HEIGHT), "white")
    draw = ImageDraw.Draw(img)

    # Draw header line
    draw.line([(MARGIN, MARGIN + 60), (WIDTH - MARGIN, MARGIN + 60)], fill="#CCCCCC", width=2)
    
    # Draw header text
    draw.text((MARGIN, MARGIN), "LINKDROP: DIGITAL MARKETING & TECHNICAL REPORT", fill="#666666", font=font_page)

    # Draw page title
    y = MARGIN + 90
    draw.text((MARGIN, y), title.upper(), fill="#111111", font=font_title)
    y += 70

    # Draw page subtitle if present
    if subtitle:
        draw.text((MARGIN, y), subtitle, fill="#555555", font=font_subtitle)
        y += 60

    # Calculate dimensions and layout dynamically
    ss_h = 0
    ss_w = 0
    ss_top = 0
    if show_screenshot:
        screenshot_path = screenshot_file
        if os.path.exists(screenshot_path):
            try:
                ss_img = Image.open(screenshot_path)
                # Limit height to max 420px to prevent going off the page
                max_h = 420
                ss_h = max_h
                ss_w = int((ss_h / ss_img.height) * ss_img.width)
                # Draw 40px above footer line (1510)
                ss_top = 1470 - ss_h
                max_y_limit = ss_top - 30
            except Exception as e:
                print(f"Error calculating image layout: {e}")
                max_y_limit = HEIGHT - MARGIN - 500
        else:
            max_y_limit = HEIGHT - MARGIN - 500
    else:
        max_y_limit = HEIGHT - MARGIN - 80

    # Draw body text
    lines = wrap_text(content_text, font_body, MAX_TEXT_WIDTH)
    line_spacing = 38
    for line in lines:
        if y > max_y_limit:
            break  # Prevent text overlapping the image
        if line == "":
            y += 20  # Paragraph spacing
        else:
            draw.text((MARGIN, y), line, fill="#222222", font=font_body)
            y += line_spacing

    # Draw screenshot if requested
    if show_screenshot and ss_top > 0:
        screenshot_path = screenshot_file
        if os.path.exists(screenshot_path):
            try:
                ss_img = Image.open(screenshot_path)
                ss_img_resized = ss_img.resize((ss_w, ss_h), Image.Resampling.LANCZOS)
                
                # Draw border
                border_margin = 3
                border_box = [
                    ((WIDTH - ss_w) // 2) - border_margin,
                    ss_top - border_margin,
                    ((WIDTH + ss_w) // 2) + border_margin,
                    ss_top + ss_h + border_margin
                ]
                draw.rectangle(border_box, outline="#DDDDDD", width=2)

                # Paste image
                img.paste(ss_img_resized, (((WIDTH - ss_w) // 2), ss_top))

                # Draw caption
                if caption:
                    bbox = font_caption.getbbox(caption)
                    w = bbox[2] - bbox[0]
                    draw.text(((WIDTH - w) // 2, ss_top + ss_h + 15), caption, fill="#555555", font=font_caption)
            except Exception as e:
                print(f"Error drawing screenshot: {e}")

    # Draw footer line
    draw.line([(MARGIN, HEIGHT - MARGIN - 40), (WIDTH - MARGIN, HEIGHT - MARGIN - 40)], fill="#CCCCCC", width=2)

    # Draw page number
    page_str = f"Page {page_num}"
    bbox = font_page.getbbox(page_str)
    w = bbox[2] - bbox[0]
    draw.text(((WIDTH - w) // 2, HEIGHT - MARGIN - 30), page_str, fill="#666666", font=font_page)

    # Save image
    output_dir = "ilovepdf_pages-to-jpg"
    filename = f"Madhusmita Panda Internship Report (1)_page-{page_num:04d}.jpg"
    filepath = os.path.join(output_dir, filename)
    img.save(filepath, "JPEG", quality=95)
    print(f"Saved {filepath}")

# Define digital-marketing focused content for all pages (6 to 38)
pages_data = {
    6: {
        "title": "Table of Contents",
        "subtitle": "",
        "text": "1. Introduction to LinkDrop\n   - 1.1 Project Overview & Digital Marketing Purpose\n   - 1.2 Marketing Objectives of the Project\n   - 1.3 Scope of the Application\n   - 1.4 Technology Stack & Integrations\n\n2. System Architecture\n   - 2.1 Three-Tier Architecture Design\n   - 2.2 System Workflow & Data Flow\n\n3. Core Modules & Digital Marketing Implementation\n   - 3.1 Link Customizer & Split-Pane Layout\n   - 3.2 Link Scheduling Engine & Dynamic Campaign Controls\n   - 3.3 Email Subscriber Capture System & Lead Generation\n   - 3.4 Dynamic QR Code Generator for Offline-to-Online Funnels\n   - 3.5 Device & Country Analytics Engine (Traffic Telemetry)\n\n4. Database Design & API Endpoints\n   - 4.1 Relational Database Design Overview\n   - 4.2 API Endpoint Architecture\n\n5. Development Steps & Deployments\n   - 5.1 Database Integration & Migrations\n   - 5.2 Backend API Deployment on Render\n   - 5.3 Frontend Static App Deployment on Netlify\n\n6. Work History & Tasks\n   - 6.1 Weekly Development Task Timelines\n   - 6.5 Testing & Verification\n\n7. Major Findings & Discoveries\n   - 7.1 Database Persistence & CORS Policies\n\n8. Conclusion & Future Scope\n   - 8.1 Project Evaluation & Summary",
        "show_screenshot": False,
        "caption": ""
    },
    7: {
        "title": "Chapter 1: Introduction to LinkDrop",
        "subtitle": "1.1 Project Overview & Digital Marketing Purpose",
        "text": "LinkDrop is a modern full-stack web application designed as a bio-link page builder. It addresses a core need in the creator economy: consolidating multiple external URLs, social media profiles, and email subscription forms into a single, cohesive, high-performance landing page.\n\nIn the era of modern digital media, platforms like Instagram, TikTok, and Twitter restrict users to a single link in their profiles. LinkDrop acts as a lead generation aggregator, allowing creators to build custom bio-link websites where their followers can navigate to all their latest content, store locations, newsletters, and products easily.\n\nUnlike traditional bio-link builders, LinkDrop focuses on advanced premium features including custom design themes, time-based link scheduling, dynamic QR code generation, subscriber management, and localized audience tracking, delivering a comprehensive toolset for digital marketing.",
        "show_screenshot": True,
        "screenshot_file": "website_screenshot.png",
        "caption": "Figure 1.1: LinkDrop Live Landing Page Layout and CTA Modules"
    },
    8: {
        "title": "Chapter 1: Introduction to LinkDrop",
        "subtitle": "1.2 Marketing Objectives of the Project",
        "text": "The primary objectives of the LinkDrop project include:\n\n1. Centralization: Creating a unified digital hub for social profiles, custom links, and subscriber newsletters.\n\n2. User-Centric Design: Offering a beautiful, modern interface with interactive preview capabilities and real-time custom styling options.\n\n3. Marketing Automation: Implementing a robust scheduling engine to let users automate when their links are active or inactive.\n\n4. Database Reliability: Transitioning the storage mechanism to a serverless cloud PostgreSQL database (Neon) to guarantee persistent data storage and rapid query execution.\n\n5. Offline Integration: Automatically generating dynamic QR codes so creators can onboard physical/offline audiences into their digital network.",
        "show_screenshot": False,
        "caption": ""
    },
    9: {
        "title": "Chapter 1: Introduction to LinkDrop",
        "subtitle": "1.3 Scope of the Application",
        "text": "The scope of LinkDrop spans both individual personal branding and enterprise-level social marketing campaigns. The project is designed with modularity, security, and extensibility in mind.\n\nKey areas of scope include:\n\n* Personal Branding: Offering a highly interactive interface where creators can instantly upload custom avatars, edit titles, and select HSL-tailored color themes (e.g. Purple Glow, Cyber Cyan, Neon Pink, Sunset Orange).\n\n* SaaS-Ready Architecture: Built with full-stack JWT authentication, user routing, page customization control, and clean data isolation.\n\n* Developer Extensibility: The code is designed to be easily extensible, allowing additional social card embeds, custom subdomains, or payment gateways to be added in the future.",
        "show_screenshot": False,
        "caption": ""
    },
    10: {
        "title": "Chapter 1: Introduction to LinkDrop",
        "subtitle": "1.4 Technology Stack & Integrations",
        "text": "LinkDrop employs a modern, production-grade technology stack chosen for speed, scalability, and developer experience:\n\n* Presentation Layer (Frontend):\n  - React.js: Used for building a component-based, interactive user interface.\n  - Vite: Fast next-generation frontend bundler.\n  - Axios: Handles dynamic backend API requests.\n\n* Application Layer (Backend):\n  - Node.js & Express.js: Lightweight, event-driven web server for RESTful APIs.\n  - JWT: For stateless, secure token-based user authentication.\n\n* Data Layer (Database):\n  - PostgreSQL: Relational database hosted serverless on Neon.tech.\n  - Prisma ORM: For schema modeling, type safety, and database migrations.\n\n* Cloud Infrastructure:\n  - Netlify: For static frontend CDN hosting.\n  - Render: For hosting the Node/Express backend API.",
        "show_screenshot": False,
        "caption": ""
    },
    11: {
        "title": "Chapter 2: System Architecture",
        "subtitle": "2.1 Three-Tier Architecture Design",
        "text": "LinkDrop is structured as a Three-Tier Web Application to ensure separation of concerns, high maintainability, and clean boundaries:\n\n1. Presentation Tier (React Frontend):\n   This tier manages the user's browser view. It renders the admin dashboard (for creating pages and checking analytics) and the public-facing bio-link pages. It communicates with the backend solely via JSON HTTP API calls.\n\n2. Logic Tier (Express Backend):\n   The server processes business logic, validates API requests, runs authentication middleware, sanitizes database queries, and tracks tracking redirects.\n\n3. Data Tier (PostgreSQL Database):\n   Stores data persistently. Managed through Prisma, it houses tables for Users, Pages, Links, ClickEvents (Analytics), and Newsletter Subscribers.",
        "show_screenshot": False,
        "caption": ""
    },
    12: {
        "title": "Chapter 2: System Architecture",
        "subtitle": "2.2 System Workflow & Data Flow",
        "text": "The data flow within LinkDrop follows a request-response cycle:\n\n1. Creator Logs In: The client sends login requests to `/api/auth/login`. The server verifies password hashes using bcrypt and returns a JSON Web Token (JWT). The client stores this token in localStorage.\n\n2. Data Management: Stored JWTs are attached to the `Authorization` header of subsequent requests to fetch/update link and page details.\n\n3. Visitor Accesses Page: The visitor hits the public endpoint `/p/:username`. The backend queries the database, filters out expired or scheduled links that are not yet active, logs a page view, and returns the customized page data.\n\n4. Analytics Logging: When a visitor clicks a link, they hit `/api/track/:linkId`. The server logs the click event asynchronously (storing device type, referrer, and location) and instantly redirects the user to the destination URL.",
        "show_screenshot": False,
        "caption": ""
    },
    13: {
        "title": "Chapter 3: Core Modules & Implementation",
        "subtitle": "3.1 Link Customizer & Split-Pane Layout",
        "text": "The Link Customizer is the focal point of the LinkDrop editor. It implements a modern split-pane design to elevate developer and user aesthetics:\n\n* The Left Panel: Houses controls to configure the creator's page. It contains input fields for custom titles, bio text, avatar image uploads, and active theme pickers. It also features a draggable link manager to add, toggle, or delete individual link buttons.\n\n* The Right Panel: Contains a persistent, live-updating mobile mockup preview. As the user alters colors, toggles links, or edits bios, the changes immediately re-render inside the simulated phone screen.\n\nThis responsive mockup replicates the public bio page behavior exactly, preventing users from needing to publish and refresh to inspect their designs.",
        "show_screenshot": True,
        "screenshot_file": "dashboard_screenshot.png",
        "caption": "Figure 3.1: Live Link Editor UI Mockup and Interactive Mobile Preview"
    },
    14: {
        "title": "Chapter 3: Core Modules & Implementation",
        "subtitle": "3.2 Link Scheduling Engine & Campaign Control",
        "text": "Social media marketing campaigns frequently require links to be active only during specific time windows (e.g. flash sales, event ticket releases, live streams).\n\nTo automate this process, LinkDrop includes a time-based scheduling engine:\n\n* UI Controls: In the link editor modal, users can enable scheduling and choose optional Start and End dates using visual date-time inputs.\n\n* Database Integration: The database schema stores these settings as nullable DateTime fields (`scheduledStart` and `scheduledEnd`).\n\n* Backend Logic: When fetching public bio pages, the backend runs queries comparing the current server timestamp against these fields. Expired links or links scheduled for the future are automatically omitted from the payload.",
        "show_screenshot": False,
        "caption": ""
    },
    15: {
        "title": "Chapter 3: Core Modules & Implementation",
        "subtitle": "3.3 Email Subscriber Capture System & Lead Gen",
        "text": "LinkDrop shifts the bio-link page from a simple list of buttons to an active marketing machine by including a newsletter subscriber capture module:\n\n* Interactive Widget: Creators can toggle a newsletter signup form on their profile page. This adds an elegant card with email input fields.\n\n* Secure Submission: Visitors type their email, which is sent via a POST request to `/p/:username/subscribe`. The server sanitizes the input and writes the email record into the database, linked to the creator's page.\n\n* CSV Export Utility: Within the creator dashboard, the 'Subscribers' tab lists all emails collected. A built-in JavaScript utility allows the creator to export their email list directly into a CSV spreadsheet file for email client import.",
        "show_screenshot": True,
        "screenshot_file": "subscribers_screenshot.png",
        "caption": "Figure 3.2: Subscribers Panel showing Captured Lead Emails and CSV Export"
    },
    16: {
        "title": "Chapter 3: Core Modules & Implementation",
        "subtitle": "3.4 Dynamic QR Code Generator",
        "text": "To connect physical offline branding with digital channels, LinkDrop includes an automated QR code generator:\n\n* Generation: When a user creates their bio-link page, the system generates a unique QR code pointing to their public URL (e.g., `https://linkdropps.netlify.app/p/username`).\n\n* High-Quality Rendering: The dashboard renders this QR code dynamically using a clean HTML canvas element, ensuring it adjusts to different screen sizes.\n\n* One-Click Downloads: Users can download the QR code directly as a PNG file. This makes it instantly available for use on print advertising, packaging, merchandise, or business cards.",
        "show_screenshot": False,
        "caption": ""
    },
    17: {
        "title": "Chapter 3: Core Modules & Implementation",
        "subtitle": "3.5 Device & Country Analytics Engine",
        "text": "LinkDrop provides creators with a detailed, insights-driven analytics dashboard:\n\n* Clicks and Page Views: Clicks are logged using a redirection route `/api/track/:linkId`. The server extracts metadata from the HTTP request headers.\n\n* Metadata Extraction:\n  - User-Agent: Parsed to group visitor platforms into Mobile, Desktop, and Tablet.\n  - Referrer: Evaluated to tag the traffic origin (e.g. YouTube, Instagram, Direct).\n  - Location: Analyzed via GeoIP headers or location tags to identify visitor countries.\n\n* Aggregation: The analytics dashboard processes these records into visual progress indicators, charts, and breakdowns, highlighting the performance of each link.",
        "show_screenshot": True,
        "screenshot_file": "analytics_screenshot.png",
        "caption": "Figure 3.3: Analytics Panel showing Device Breakdowns and Referral Channels"
    },
    18: {
        "title": "Chapter 4: Database Design & API Endpoints",
        "subtitle": "4.1 Relational Database Design Overview",
        "text": "For relational data integrity, LinkDrop uses a PostgreSQL database. Managing full-stack database interactions manually is error-prone; thus, we use Prisma ORM.\n\nPrisma provides:\n- Declared data models that represent database tables.\n- Full static type safety inside the Node.js backend.\n- Automatic schema migrations.\n\nThe database consists of 5 core tables: `User`, `Page`, `Link`, `ClickEvent`, and `Subscriber`. Cascading deletes are enforced so that deleting a user account automatically cleans up their page settings, links, analytics, and subscribers.",
        "show_screenshot": False,
        "caption": ""
    },
    19: {
        "title": "Chapter 4: Database Design & API Endpoints",
        "subtitle": "4.1.1 Prisma Data Models: User and Page",
        "text": "The `User` and `Page` models represent the primary accounts:\n\n```prisma\nmodel User {\n  id           String   @id @default(uuid())\n  email        String   @unique\n  passwordHash String\n  createdAt    DateTime @default(now())\n  page         Page?\n}\n\nmodel Page {\n  id          String       @id @default(uuid())\n  userId      String       @unique\n  user        User         @relation(fields: [userId], references: ...)\n  username    String       @unique\n  displayName String       @default(\"\")\n  bio         String       @default(\"\")\n  avatarUrl   String       @default(\"\")\n  theme       String       @default(\"purple\")\n  isPublished Boolean      @default(true)\n  createdAt   DateTime     @default(now())\n  links       Link[]\n  clicks      ClickEvent[]\n  subscribers Subscriber[]\n}\n```",
        "show_screenshot": False,
        "caption": ""
    },
    20: {
        "title": "Chapter 4: Database Design & API Endpoints",
        "subtitle": "4.1.2 Prisma Data Models: Link, ClickEvent & Subscriber",
        "text": "The `Link`, `ClickEvent`, and `Subscriber` models handle content and tracking:\n\n```prisma\nmodel Link {\n  id             String       @id @default(uuid())\n  pageId         String\n  page           Page         @relation(fields: [pageId], references: ...)\n  title          String\n  url            String\n  icon           String       @default(\"🔗\")\n  sortOrder      Int          @default(0)\n  isActive       Boolean      @default(true)\n  scheduledStart DateTime?\n  scheduledEnd   DateTime?\n  createdAt      DateTime     @default(now())\n  clicks         ClickEvent[]\n}\n\nmodel ClickEvent {\n  id        String   @id @default(uuid())\n  linkId    String\n  link      Link     @relation(fields: [linkId], references: ...)\n  pageId    String\n  page      Page     @relation(fields: [pageId], references: ...)\n  clickedAt DateTime @default(now())\n  userAgent String   @default(\"\")\n  referrer  String   @default(\"\")\n}\n```",
        "show_screenshot": False,
        "caption": ""
    },
    21: {
        "title": "Chapter 4: Database Design & API Endpoints",
        "subtitle": "4.2 API Endpoint Architecture (Part 1)",
        "text": "The Node/Express backend exposes a clean RESTful API: \n\n* User Authentication Routes (`/api/auth`):\n  - `POST /register`: Registers a new user account, hashes their password with bcrypt, generates an auto-assigned public username, and initializes their default page.\n  - `POST /login`: Validates password credentials, signs a secure JWT, and returns it to the client.\n\n* Page Customizer Routes (`/api/page`):\n  - `GET /`: Fetches the page profile details, links, and styling of the logged-in user.\n  - `PUT /`: Updates page configuration, including avatars, biography descriptions, and colors.",
        "show_screenshot": False,
        "caption": ""
    },
    22: {
        "title": "Chapter 4: Database Design & API Endpoints",
        "subtitle": "4.2.2 API Endpoint Architecture (Part 2)",
        "text": "The core operational routes manage links, tracking, and newsletter subscriptions:\n\n* Link Management Routes (`/api/links`):\n  - `POST /`: Adds a new link card with titles, URLs, icons, and schedule limits.\n  - `PUT /:id`: Edits an existing link's settings.\n  - `DELETE /:id`: Removes a link.\n\n* Public-Facing Profile Routes:\n  - `GET /p/:username`: Public page fetch. Queries the profile details and active links without requiring JWT authentication.\n  - `POST /p/:username/subscribe`: Appends a visitor's email address to the newsletter subscription list.\n  - `POST /api/track/:linkId`: Redirection tracker. Registers user statistics and returns the target URL.",
        "show_screenshot": False,
        "caption": ""
    },
    23: {
        "title": "Chapter 5: Development Steps & Deployments",
        "subtitle": "5.1 Database Integration & Migrations",
        "text": "LinkDrop's development followed an iterative full-stack workflow. The first critical deployment step was transitioning from a local SQLite database to a cloud database:\n\n1. Creating database instances on Neon.tech (serverless PostgreSQL).\n2. Modifying `server/prisma/schema.prisma` datasource provider from 'sqlite' to 'postgresql'.\n3. Loading the database URL into `server/.env`.\n4. Running `npx prisma db push` from the command line to construct the tables directly in the Neon cloud instance.\n5. Re-generating the Prisma Client library locally using `npx prisma generate` to ensure proper database client functions.",
        "show_screenshot": False,
        "caption": ""
    },
    24: {
        "title": "Chapter 5: Development Steps & Deployments",
        "subtitle": "5.2 Backend API Deployment on Render",
        "text": "With the cloud database verified, the Express backend API was hosted on Render:\n\n1. The source code repository was pushed to a remote GitHub account.\n2. On Render, a new 'Web Service' was created and connected to the GitHub repository.\n3. The root folder configuration was targeted to the `/server` directory.\n4. The build commands were set to run `npm install` and compile the Prisma Client.\n5. The start command was configured as `node src/index.js`.\n6. Environment variables (`DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV`) were added to the secure Render vault. Render built the server and issued the public URL: `https://linkdrop-1owu.onrender.com`.",
        "show_screenshot": False,
        "caption": ""
    },
    25: {
        "title": "Chapter 5: Development Steps & Deployments",
        "subtitle": "5.3 Frontend Static App Deployment on Netlify",
        "text": "The React/Vite client application was deployed on Netlify to achieve high performance CDN delivery:\n\n1. Connected the GitHub repository to Netlify.\n2. Targeted the root configuration to the `/client` directory.\n3. Set the build command to `npm run build` and publish directory to `dist`.\n4. Configured client-side routing rules inside a `_redirects` file to handle React Router paths.\n5. Set up dynamic API routing in `client/src/api/index.js` so that production frontend builds hit the live Render endpoint, while local builds proxy to local ports.",
        "show_screenshot": False,
        "caption": ""
    },
    26: {
        "title": "Chapter 5: Development Steps & Deployments",
        "subtitle": "5.4 Cross-Origin Resource Sharing (CORS) Security",
        "text": "Because the React frontend is hosted on Netlify (`linkdropps.netlify.app`) and the backend runs on Render (`linkdrop-1owu.onrender.com`), browsers block cross-origin requests by default due to safety features.\n\nTo fix this:\n* Express was updated with `cors` middleware.\n* Rather than using wildcard `*` (which blocks credential sharing), the middleware was configured with a regex-style check.\n* The backend validates request origins and permits any request coming from `localhost` or subdomains ending in `.vercel.app` and `.netlify.app` dynamically, allowing seamless full-stack communication.",
        "show_screenshot": False,
        "caption": ""
    },
    27: {
        "title": "Chapter 6: Work History & Tasks",
        "subtitle": "6.1 Week 1: Project Setup & Link Manager",
        "text": "The project was divided into a 4-week development cycle. Week 1 focused on building the project skeleton and baseline link CRUD controls:\n\n* Staged project structures for `/client` (Vite) and `/server` (Express).\n* Modeled user and link schemas inside Prisma using local SQLite storage.\n* Developed CRUD controllers for adding, editing, reordering, and deleting links.\n* Programmed the visual link editor cards and the Split-Pane dashboard layout.\n* Completed the basic live Mobile Preview mockup mirroring active link additions.",
        "show_screenshot": False,
        "caption": ""
    },
    28: {
        "title": "Chapter 6: Work History & Tasks",
        "subtitle": "6.2 Week 2: Link Scheduling & Google Auth Simulation",
        "text": "Week 2 focused on advanced features and user onboarding improvements:\n\n* Integrated time-based scheduling fields (`scheduledStart`, `scheduledEnd`) inside the Prisma schema.\n* Programmed date-time selection pickers in the dashboard modals.\n* Added background expiration logic filtering out links during profile fetches.\n* Developed a simulated Google Login feature on the authentication panel. Clicking 'Continue with Google' registers and logs the user in automatically using sandbox emails, which reduces sign-up friction.",
        "show_screenshot": False,
        "caption": ""
    },
    29: {
        "title": "Chapter 6: Work History & Tasks",
        "subtitle": "6.3 Week 3: Email Subscribers & QR Codes",
        "text": "Week 3 introduced audience capture tools and offline integration:\n\n* Developed the public-facing Newsletter signup form in the page renderer.\n* Added database models and controllers to store subscriber emails securely.\n* Built the Subscribers dashboard panel with full list views and sorting.\n* Created the frontend CSV export utility to convert subscriber arrays to Excel/CSV spreadsheets.\n* Programmed the dynamic QR code canvas generator in the editor, allowing creators to view and download their landing page's custom QR codes.",
        "show_screenshot": False,
        "caption": ""
    },
    30: {
        "title": "Chapter 6: Work History & Tasks",
        "subtitle": "6.4 Week 4: Device & Country Analytics",
        "text": "Week 4 was dedicated to data telemetry and production polishing:\n\n* Built the redirect tracker `/api/track/:linkId` to capture and forward clicks.\n* Coded headers extraction algorithms in the backend to categorize visitor devices (Desktop, Mobile, Tablet) and referrers (YouTube, Instagram, Direct).\n* Added country localization tagging by evaluating geolocation headers.\n* Created the Analytics panel on the dashboard showing device percentages, top links, and country flags. Console alerts notify creators when links cross traffic milestones.",
        "show_screenshot": False,
        "caption": ""
    },
    31: {
        "title": "Chapter 6: Work History & Tasks",
        "subtitle": "6.5 Testing & Verification",
        "text": "Verification and quality assurance checks were run throughout development:\n\n* API Testing: Used Postman and console scripts to verify authentication flows, token verification, and invalid credential blocks.\n* UI Validation: Tested the design layout across different resolutions (iPhone, Android, tablet, and desktop screens) to verify responsive scaling.\n* Build Checks: Verified that `npm run build` completed successfully without any compilation warnings, ensuring a clean static payload for CDNs.",
        "show_screenshot": False,
        "caption": ""
    },
    32: {
        "title": "Chapter 7: Major Findings & Discoveries",
        "subtitle": "7.1 Local SQLite vs. Cloud PostgreSQL Persistence",
        "text": "Early stage database testing relied on SQLite. However, modern serverless platforms like Render deploy application codes inside transient containers. Whenever the container sleeps or redeploys, all local files—including the SQLite database file—are lost.\n\nDiscoveries:\n* Serverless applications require decoupled persistent database servers.\n* Transitioning to a dedicated database host (Neon.tech) ensured that data remains completely safe and persistent across server sleep cycles, redeploys, and scaling.",
        "show_screenshot": False,
        "caption": ""
    },
    33: {
        "title": "Chapter 7: Major Findings & Discoveries",
        "subtitle": "7.2 CORS Preflight Mechanics and Cookie Credentials",
        "text": "Deploying the frontend and backend to separate domains triggered cross-origin blocks in browsers. During API requests (like `/register`), browsers send a preflight HTTP `OPTIONS` request to check if the destination server allows requests from the client domain.\n\nDiscoveries:\n* Standard wildcard headers (`Access-Control-Allow-Origin: *`) are rejected by browsers if the requests include authentication cookies/credentials.\n* The backend must inspect the request origin and echo it back in the headers explicitly if it matches a pre-approved list.",
        "show_screenshot": False,
        "caption": ""
    },
    34: {
        "title": "Chapter 7: Major Findings & Discoveries",
        "subtitle": "7.3 Transaction vs. Session Mode Connection Pooling",
        "text": "Serverless backends open and close database connections rapidly, which can overwhelm traditional databases like PostgreSQL.\n\nDiscoveries:\n* Using transaction poolers (like PgBouncer or Supavisor at port `6543`) allows multiple server requests to share database connections efficiently.\n* However, poolers do not support DDL commands (like table creation or database migrations). Therefore, Prisma must use the direct database connection (port `5432` or direct host) during migrations and a pooled URL for normal queries.",
        "show_screenshot": False,
        "caption": ""
    },
    35: {
        "title": "Chapter 7: Major Findings & Discoveries",
        "subtitle": "7.4 Security Analysis of JWT & Stateless Authentication",
        "text": "Traditional session storage requires the server to maintain database logs of logged-in sessions, which slows down scaling.\n\nDiscoveries:\n* JSON Web Tokens (JWT) store the user's session details directly in a cryptographically signed format on the client.\n* The backend verifies the token using a secret key (`JWT_SECRET`) without querying the database, making authentication extremely fast.\n* Token expiration is set to 7 days, balancing user experience with security.",
        "show_screenshot": False,
        "caption": ""
    },
    36: {
        "title": "Chapter 8: Conclusion",
        "subtitle": "8.1 Project Evaluation & Summary",
        "text": "LinkDrop has successfully achieved its development goals, producing a premium, fully-functional, cloud-hosted bio-link builder website. \n\nThe project demonstrates:\n* Modern full-stack development using React, Express, Prisma, and PostgreSQL.\n* Advanced UI elements, featuring a live mobile mockup preview, dark-mode aesthetics, and clean layouts.\n* Essential SaaS features like link scheduling, newsletter capture, dynamic QR code creation, and user telemetry analytics.\n* Cost-free cloud infrastructure setups using Neon, Render, and Netlify.",
        "show_screenshot": True,
        "screenshot_file": "public_bio_screenshot.png",
        "caption": "Figure 8.1: Live Public Bio landing page for Madhusmita Panda"
    },
    37: {
        "title": "Chapter 8: Conclusion",
        "subtitle": "8.2 Future Scope: Custom Domains",
        "text": "While LinkDrop assigns public profile pages under a standardized route (e.g. `/p/username`), a major upgrade in future iterations will be custom domain mapping:\n\n* Technical Implementation: Creators will be able to point their own custom domains (e.g. `links.mybrand.com`) to their LinkDrop page.\n* DNS Configuration: The system will run custom proxy servers (using Caddy or Nginx) to automatically request SSL certificates and route traffic to the correct user profile based on host headers.",
        "show_screenshot": False,
        "caption": ""
    },
    38: {
        "title": "Chapter 8: Conclusion",
        "subtitle": "8.3 Future Scope: Payment Links & Third-Party Embeds",
        "text": "To expand the app's value to creators, future development scopes will integrate e-commerce tools:\n\n* Stripe & PayPal Integrations: Allow creators to collect tips, sell digital downloads, or take bookings directly on their bio-link page.\n* Rich Media Embeds: Enable dynamic integrations for YouTube players, Spotify playlists, and Twitter/X feeds directly within the page layout.\n* Advanced Analytics Graphs: Provide interactive chart displays for traffic metrics over months.",
        "show_screenshot": False,
        "caption": ""
    }
}

# Run loop to generate pages
for page_num, data in pages_data.items():
    draw_page(
        page_num, 
        data["title"], 
        data["subtitle"], 
        data["text"], 
        show_screenshot=data["show_screenshot"], 
        screenshot_file=data.get("screenshot_file", "website_screenshot.png"),
        caption=data["caption"]
    )

print("All report pages generated successfully!")
