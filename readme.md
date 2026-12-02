<div align="center">

# 🚗 Campus Glide · SU-Hub

**A Centralized Student Resource Launcher & Real-Time Campus Parking Portal**

_Built for Southern University and A&M College · Fall 2026_

![HTML5](https://shields.io)
![CSS3](https://shields.io)
![JavaScript](https://shields.io)

</div>

---

## 📖 Overview

**Campus Glide** eliminates the hassle of juggling separate campus logins and circling full parking lots. Designed around a clean **Three-Tier Architecture** (Boundary, Control, and Entity layers), the web application gives daily commuters and students a single hub to authenticate, launch campus services, reserve parking windows, and receive automated alerts when full lots open up.

---

## ✨ Core Features

- 🔐 **Account Registration & Authentication**: Create personal student demo accounts or sign in with credential verification (`michael@subr.edu` / `password123`) backed by `localStorage` persistence.
- 🧭 **SU-Hub App Launcher**: A unified student dashboard featuring **Parking Portal** alongside roadmap previews for upcoming university modules (_My Schedule_, _Health Portal_, _Financial Aid_, _Jaguar Learn_, and _SU Library_).
- 🅿️ **Real-Time Parking Lot Reservations**: Check live capacity across six campus lots (`A1`–`F6`), filter by permit type, reserve arrival windows, and manage active spots in **My Active Reservations**.
- 🔔 **Automated Lot Queue & Live Alerts**: Enter the exact number of spots needed for a full lot. Active sessions poll live simulated campus traffic every 2.5 seconds and trigger a pulsing visual banner and Web Audio chime as soon as open spots exceed your request (`openLots > request`).
- 🎨 **Adaptive Dark & Light Themes**: Seamless theme switching synced across every page (`index.html`, `dashboard.html`, and `glide.html`).

---

## 🏗️ Three-Tier Project Structure

```text
campus-glide/
├── index.html          # Boundary Layer: Login & Account Registration Screen
├── dashboard.html      # Boundary Layer: SU-Hub Centralized App Launcher
├── glide.html          # Boundary Layer: Parking Reservation & Lot Queue Portal
├── README.md           # Project Documentation
├── css/
│   └── styles.css      # Presentation Layer: Dark/Light Theme & Responsive Layout
└── js/
    ├── database.js     # Entity Layer: Simulated Campus Data & LocalStorage Persistence
    ├── processor.js    # Control Layer: Validation, Matching & Queue Threshold Logic
    └── interface.js    # Boundary Controller: Event Listeners, DOM Rendering & Audio Alerts
```

---

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com
   cd campus-glide
   ```
2. **Launch in VS Code**
   - Open the `campus-glide` folder in **VS Code**.
   - Right-click `index.html` and select **Open with Live Server** (or open `index.html` directly in any modern browser).
3. **Test with Demo Credentials**
   - **Email / SU ID**: `michael@subr.edu` (or `20240482`)
   - **Password**: `password123`

---

## 🛠️ Scope & Delimitations

- Runs on simulated campus data stubs (`localStorage`) rather than live university servers.
- Scoped strictly to the five core student-facing workflows (Registration, Login, App Selection, Parking Reservation, and Lot Queue Alerts) without online payment processing.

---

## 👥 Team Brake-Through

| Member              | Role                                  |
| :------------------ | :------------------------------------ |
| **Michael Black**   | Leader / Innovator                    |
| **Trinity Authurs** | Peacekeeper / Organizer (Note Taking) |
| **Jasmine Myles**   | Innovator / Organizer                 |

---

<div align="center">
  <sub>Southern University and A&M College · Baton Rouge, Louisiana</sub>
</div>
