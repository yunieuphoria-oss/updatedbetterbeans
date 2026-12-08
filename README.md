# Better Beans Co. ☕🌱
*Artisanal Specialty Coffee Roastery • Ecoland, Davao City, Philippines*

> **⚠️ ACADEMIC DISCLAIMER**  
> This website and web application were developed strictly as an **undergraduate student academic project** for **IT105 – Integrative Programming** for educational and laboratory presentation purposes. **Better Beans Co. is not officially affiliated with, endorsed by, or connected to any real commercial business or entity.** All products, prices, and transactions featured on this platform are simulated demo data.

---

## 🌐 Live Website
* **GitHub Pages Demo:** [https://yunieuphoria-oss.github.io/better-beans-co/](https://yunieuphoria-oss.github.io/better-beans-co/)
* **Source Repository:** [https://github.com/yunieuphoria-oss/better-beans-co](https://github.com/yunieuphoria-oss/better-beans-co)

---

## 🚀 Key Features
- **Minimalist Aesthetic**: Designed with a peaceful, warm pastel brown and cream palette (`#FAF7F2`, `#8C7365`, `#C3B091`) paired with ambient cafe audio playback.
- **Ask Barista AI Assistant**: Interactive floating chat widget providing instant recommendations on single-origin beans, iced beverages, and store hours, protected against script injection.
- **Customer Portal & Ordering Loop**: Browse single-origin harvests (Mt. Apo, Bukidnon, Lake Sebu) and handcrafted cafe drinks, create/switch customer accounts, add items to the cart, and check out to generate a printable **SHA-256 signed digital receipt** (`ORD-###`) that syncs directly into the live admin queue.
- **Interactive Roastery Location**: Integrated Google Maps embed, storefront address, store hours, and contact details located directly beneath the "About Us" section.
- **Software Security Controls**:
  - **Cryptographic Hashing & Digital Signatures**: Customer passwords are hashed using **SHA-256** (Web Crypto API), and every completed order generates a tamper-evident SHA-256 receipt signature.
  - **BotGuard Verification**: Automated bot protection challenge required prior to customer registration, login, and staff authentication.
  - **Content Security Policy (CSP) & Input Sanitization**: Strict meta CSP rules and HTML sanitization to mitigate XSS and unauthorized script execution.
  - **Immutable Master Price Catalog**: Server-style locked product pricing prevents client-side DOM/cart price tampering.
  - **Hidden Staff Gateway & Role-Based Access Control (RBAC)**: Completely hidden from the public navigation bar; accessed by double-clicking **`© 2026 Better Beans Co.`** in the footer and passing **Two-Factor Authentication (2FA)** (username, passphrase, and 6-digit Security PIN).
  - **Real-Time Security Audit Log**: Tracks blocked unverified logins, account creations, signed order hashes, and admin updates.
- **Admin Management Suite**: Restricted staff dashboard featuring **Overview Metrics**, **Live Orders**, **Products & Stock**, **Customer Accounts**, and the **Security Audit Log**.

---

## 🔐 Evaluator / Staff Console Access
To inspect the hidden **Admin Management Suite**:
1. Scroll to the bottom footer and **double-click** `© 2026 Better Beans Co.`
2. Enter the evaluator credentials:
   - **Username:** `barista_admin`
   - **Passphrase:** `QuietBrew@2026!`
   - **6-Digit 2FA PIN:** `482910`
3. Complete the **BotGuard** verification checkbox and click **Authenticate & Enter Console**.

---

## 🛠️ Tech Stack
- **Structure**: HTML5 (`index.html`)
- **Styling**: Tailwind CSS CDN & Custom Styles (`style.css`)
- **Interactivity, Security & State Management**: Alpine.js v3 & Web Crypto API (`app.js`)
- **Deployment**: GitHub Pages

---

## 📁 Project File Structure
```text
better-beans-co/
├── index.html                  # Main markup, CSP headers, layouts, modals, and templates
├── style.css                   # Custom color tokens, scrollbar styling, and transitions
├── app.js                      # Reactive state engine, SHA-256 crypto, BotGuard, RBAC, and audit logs
├── Betterbeans.jpg             # Storefront & brand imagery
├── coffee_barista.gif          # Hero animated visual
├── ICED CARAMEL MACCHIATTO.jpg # Cafe menu product asset
├── ICED_AMERICANO.jpg          # Cafe menu product asset
└── README.md                   # Project documentation, evaluator access, and academic disclaimer
