import os
from PIL import Image, ImageDraw, ImageFont

# Image size for screenshots
W, H = 800, 500

FONT_PATH_REGULAR = "C:/Windows/Fonts/arial.ttf"
FONT_PATH_BOLD = "C:/Windows/Fonts/arialbd.ttf"

try:
    font_lg_bold = ImageFont.truetype(FONT_PATH_BOLD, 28)
    font_md_bold = ImageFont.truetype(FONT_PATH_BOLD, 20)
    font_sm_bold = ImageFont.truetype(FONT_PATH_BOLD, 16)
    font_regular = ImageFont.truetype(FONT_PATH_REGULAR, 15)
    font_title = ImageFont.truetype(FONT_PATH_BOLD, 22)
except IOError:
    font_lg_bold = ImageFont.load_default()
    font_md_bold = ImageFont.load_default()
    font_sm_bold = ImageFont.load_default()
    font_regular = ImageFont.load_default()
    font_title = ImageFont.load_default()

def create_dashboard_mockup():
    img = Image.new("RGB", (W, H), "#0E0E12")
    draw = ImageDraw.Draw(img)

    # Draw header bar
    draw.rectangle([(0, 0), (W, 60)], fill="#16161F")
    draw.text((30, 18), "⬡ LinkDrop Admin", fill="#00F0FF", font=font_title)
    draw.text((700, 20), "Logout", fill="#888899", font=font_regular)

    # Draw Left panel (Editor)
    draw.rectangle([(30, 80), (450, 470)], fill="#16161F", outline="#2A2A38", width=1)
    draw.text((50, 100), "Link Management", fill="#FFFFFF", font=font_md_bold)
    
    # Add link card
    draw.rectangle([(50, 140), (430, 230)], fill="#20202C", outline="#3A3A4E", width=1)
    draw.text((70, 155), "Title: Follow on YouTube", fill="#FFFFFF", font=font_regular)
    draw.text((70, 180), "URL: https://youtube.com/c/testcreator", fill="#888899", font=font_regular)
    draw.rectangle([(350, 155), (410, 175)], fill="#00F0FF")
    draw.text((358, 158), "Active", fill="#0E0E12", font=font_sm_bold)

    # Add second link card
    draw.rectangle([(50, 250), (430, 340)], fill="#20202C", outline="#3A3A4E", width=1)
    draw.text((70, 265), "Title: Visit My Shop", fill="#FFFFFF", font=font_regular)
    draw.text((70, 290), "URL: https://shopify.com/store", fill="#888899", font=font_regular)
    draw.rectangle([(350, 265), (410, 285)], fill="#F59E0B")
    draw.text((358, 268), "Sched", fill="#0E0E12", font=font_sm_bold)

    # Add button
    draw.rectangle([(50, 370), (430, 420)], fill="#00F0FF")
    draw.text((180, 385), "+ Add New Link", fill="#0E0E12", font=font_md_bold)

    # Draw Right panel (Mobile Preview Frame)
    phone_x, phone_y = 520, 80
    phone_w, phone_h = 240, 370
    draw.rectangle([(phone_x, phone_y), (phone_x + phone_w, phone_y + phone_h)], fill="#060608", outline="#2A2A38", width=3)
    
    # Phone header
    draw.ellipse([(phone_x + 90, phone_y + 15), (phone_x + 150, phone_y + 25)], fill="#16161F") # Notch
    
    # Avatar
    draw.ellipse([(phone_x + 95, phone_y + 40), (phone_x + 145, phone_y + 90)], fill="#00F0FF", outline="#00F0FF", width=1)
    draw.text((phone_x + 115, phone_y + 50), "👤", fill="#000000", font=font_title)
    
    # Username
    draw.text((phone_x + 75, phone_y + 105), "@testcreator", fill="#FFFFFF", font=font_sm_bold)
    
    # Button 1
    draw.rounded_rectangle([(phone_x + 20, phone_y + 140), (phone_x + phone_w - 20, phone_y + 180)], fill="#00F0FF", radius=5)
    draw.text((phone_x + 45, phone_y + 152), "🎥 Follow on YouTube", fill="#0E0E12", font=font_sm_bold)

    # Button 2
    draw.rounded_rectangle([(phone_x + 20, phone_y + 195), (phone_x + phone_w - 20, phone_y + 235)], fill="#00F0FF", radius=5)
    draw.text((phone_x + 60, phone_y + 207), "🛍️ Visit My Shop", fill="#0E0E12", font=font_sm_bold)

    # Subscriber Box
    draw.rectangle([(phone_x + 20, phone_y + 250), (phone_x + phone_w - 20, phone_y + 320)], fill="#16161F", outline="#00F0FF", width=1)
    draw.text((phone_x + 35, phone_y + 260), "Join Newsletter", fill="#FFFFFF", font=font_sm_bold)
    draw.rectangle([(phone_x + 35, phone_y + 285), (phone_x + phone_w - 35, phone_y + 310)], fill="#20202C")
    draw.text((phone_x + 40, phone_y + 293), "Enter email...", fill="#666677", font=font_regular)

    img.save("dashboard_screenshot.png")
    print("Generated dashboard_screenshot.png")

def create_analytics_mockup():
    img = Image.new("RGB", (W, H), "#0E0E12")
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([(0, 0), (W, 60)], fill="#16161F")
    draw.text((30, 18), "⬡ Analytics Dashboard — @testcreator", fill="#00F0FF", font=font_title)

    # Core cards
    # Card 1: Views
    draw.rectangle([(30, 80), (250, 180)], fill="#16161F", outline="#2A2A38", width=1)
    draw.text((50, 95), "Total Page Views", fill="#888899", font=font_regular)
    draw.text((50, 120), "3,450", fill="#FFFFFF", font=font_lg_bold)
    draw.text((50, 155), "▲ +12% this week", fill="#00FF66", font=font_regular)

    # Card 2: Clicks
    draw.rectangle([(280, 80), (500, 180)], fill="#16161F", outline="#2A2A38", width=1)
    draw.text((300, 95), "Total Link Clicks", fill="#888899", font=font_regular)
    draw.text((300, 120), "1,248", fill="#FFFFFF", font=font_lg_bold)
    draw.text((300, 155), "▲ +18% this week", fill="#00FF66", font=font_regular)

    # Card 3: CTR
    draw.rectangle([(530, 80), (750, 180)], fill="#16161F", outline="#2A2A38", width=1)
    draw.text((550, 95), "Click-Through Rate", fill="#888899", font=font_regular)
    draw.text((550, 120), "36.2%", fill="#00F0FF", font=font_lg_bold)
    draw.text((550, 155), "▲ +2.4% health", fill="#00FF66", font=font_regular)

    # Device Breakdown chart
    draw.rectangle([(30, 210), (370, 470)], fill="#16161F", outline="#2A2A38", width=1)
    draw.text((50, 230), "Traffic by Device Type", fill="#FFFFFF", font=font_md_bold)
    
    # Progress bars
    # Mobile
    draw.text((50, 270), "Mobile (68%)", fill="#FFFFFF", font=font_regular)
    draw.rectangle([(50, 290), (350, 305)], fill="#20202C")
    draw.rectangle([(50, 290), (254, 305)], fill="#00F0FF")
    
    # Desktop
    draw.text((50, 330), "Desktop (22%)", fill="#FFFFFF", font=font_regular)
    draw.rectangle([(50, 350), (350, 365)], fill="#20202C")
    draw.rectangle([(50, 350), (116, 365)], fill="#A78BFA")

    # Tablet
    draw.text((50, 390), "Tablet (10%)", fill="#FFFFFF", font=font_regular)
    draw.rectangle([(50, 410), (350, 425)], fill="#20202C")
    draw.rectangle([(50, 410), (80, 425)], fill="#888899")

    # Referrers List
    draw.rectangle([(400, 210), (750, 470)], fill="#16161F", outline="#2A2A38", width=1)
    draw.text((420, 230), "Top Referral Sources", fill="#FFFFFF", font=font_md_bold)
    
    referrers = [
        ("1. Instagram Bio Link", "520 clicks", "41.6%"),
        ("2. YouTube Cards", "380 clicks", "30.4%"),
        ("3. TikTok Profile", "210 clicks", "16.8%"),
        ("4. Direct / Email", "138 clicks", "11.2%")
    ]
    ry = 275
    for ref, clicks, pct in referrers:
        draw.text((420, ry), ref, fill="#FFFFFF", font=font_regular)
        draw.text((600, ry), clicks, fill="#888899", font=font_regular)
        draw.text((680, ry), pct, fill="#00F0FF", font=font_regular)
        ry += 42

    img.save("analytics_screenshot.png")
    print("Generated analytics_screenshot.png")

def create_subscribers_mockup():
    img = Image.new("RGB", (W, H), "#0E0E12")
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([(0, 0), (W, 60)], fill="#16161F")
    draw.text((30, 18), "⬡ Newsletter Subscribers — @testcreator", fill="#00F0FF", font=font_title)
    
    # Export button
    draw.rectangle([(620, 12), (750, 45)], outline="#00F0FF", width=1)
    draw.text((638, 20), "📥 Export CSV", fill="#00F0FF", font=font_regular)

    # Statistics
    draw.text((30, 90), "Total Captured Leads: 142 Emails", fill="#FFFFFF", font=font_md_bold)

    # Table Header
    draw.rectangle([(30, 130), (770, 170)], fill="#16161F")
    draw.text((50, 143), "Subscriber Email", fill="#888899", font=font_sm_bold)
    draw.text((400, 143), "Sign Up Date", fill="#888899", font=font_sm_bold)
    draw.text((620, 143), "Status", fill="#888899", font=font_sm_bold)
    draw.line([(30, 170), (770, 170)], fill="#2A2A38", width=1)

    # Table rows
    subscribers = [
        ("alex.johnson92@gmail.com", "2026-06-04 18:24:12", "Active (Synced)"),
        ("sarah.m.jones@yahoo.com", "2026-06-04 15:10:45", "Active (Synced)"),
        ("rohit.kumar@outlook.com", "2026-06-04 12:45:02", "Active (Synced)"),
        ("m.panda@berhampur.edu.in", "2026-06-04 10:12:33", "Active (Synced)"),
        ("content.marketing@business.com", "2026-06-03 22:58:19", "Active (Synced)"),
        ("j.smith@corporate.org", "2026-06-03 19:30:11", "Active (Synced)")
    ]

    ty = 185
    for email, date, status in subscribers:
        draw.text((50, ty), email, fill="#FFFFFF", font=font_regular)
        draw.text((400, ty), date, fill="#888899", font=font_regular)
        draw.text((620, ty), status, fill="#00FF66", font=font_regular)
        draw.line([(30, ty + 35), (770, ty + 35)], fill="#2A2A38", width=1)
        ty += 45

    img.save("subscribers_screenshot.png")
    print("Generated subscribers_screenshot.png")

def create_public_bio_mockup():
    img = Image.new("RGB", (W, H), "#060608")
    draw = ImageDraw.Draw(img)

    # Dynamic top radial glow
    for r in range(300, 0, -5):
        alpha = int((1 - r / 300) * 40)
        draw.ellipse([(W//2 - r, -r), (W//2 + r, r)], outline=(0, 240, 255, alpha), width=5)

    # Circular Avatar
    draw.ellipse([(W//2 - 50, 50), (W//2 + 50, 150)], fill="#0E0E12", outline="#00F0FF", width=2)
    draw.text((W//2 - 20, 70), "👤", fill="#00F0FF", font=font_lg_bold)

    # User details
    draw.text((W//2 - 70, 165), "Madhusmita Panda", fill="#FFFFFF", font=font_md_bold)
    draw.text((W//2 - 55, 195), "@testcreator", fill="#00F0FF", font=font_regular)
    draw.text((W//2 - 180, 225), "B.Sc Computer Science Student | Digital Marketer Portfolio", fill="#888899", font=font_regular)

    # Link Buttons
    # Button 1
    draw.rounded_rectangle([(180, 260), (620, 310)], fill="#00F0FF", radius=8)
    draw.text((310, 275), "🎥 Follow on YouTube", fill="#0E0E12", font=font_md_bold)

    # Button 2
    draw.rounded_rectangle([(180, 330), (620, 380)], fill="#00F0FF", radius=8)
    draw.text((325, 345), "🛍️ Visit My Store", fill="#0E0E12", font=font_md_bold)

    # Newsletter Box
    draw.rectangle([(180, 400), (620, 470)], fill="#16161F", outline="#00F0FF", width=1)
    draw.text((200, 410), "Join the newsletter", fill="#FFFFFF", font=font_sm_bold)
    draw.rectangle([(200, 435), (480, 460)], fill="#20202C")
    draw.text((210, 442), "Your email address", fill="#666677", font=font_regular)
    draw.rectangle([(500, 435), (600, 460)], fill="#00F0FF")
    draw.text((515, 442), "Subscribe", fill="#0E0E12", font=font_sm_bold)

    img.save("public_bio_screenshot.png")
    print("Generated public_bio_screenshot.png")

# Generate all mockups
create_dashboard_mockup()
create_analytics_mockup()
create_subscribers_mockup()
create_public_bio_mockup()

print("All mockups generated successfully!")
