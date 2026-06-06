# 🌍 Green Sphere

> **One Planet, One Community, One Mission.**  
> *A high-fidelity, zero-trust anonymous ecosystem monitor where active citizens track pollution, coordinate with eco-guardians, nurture virtual and community forests, leverage Gemini AI verification, and redeem verified reward vouchers to safeguard our biosphere.*

---

## 📖 System Overview

**Green Sphere** is a decentralized, anonymous, full-stack citizen science platform designed to address critical environmental issues (such as illegal dumping, plastic buildup, soot emissions, and water contamination) while actively celebrating and reward positive environmental conservation (such as indigenous tree planting, beach sweeps, and community composting).

By combining community-driven active telemetry with **Gemini Generative AI**, the platform validates incoming reports, assigns severity indices and eco-restoration impact levels, publishes citizen alert feeds, coordinates warden peer-to-peer networks, runs an interactive sower simulation, and rewards green action with redeemable corporate vouchers.

---

## 🛠️ Key Architectural Modules

### 1. Anonymous Reporting & Conservation Logging Engine
Allows users to file visual pollution alerts and log active environmental conservation deeds 100% anonymously.
* **Anonymous Identifiers:** Zero trace of user telemetry. Active reporters/planters are identified by secure anonymous handles (e.g., "Mombasa Lagoon Monitor" or "Rift Valley Canopy Node").
* **Image Uploads & Reference Links:** Citizens upload direct evidence of landfill violations or post interactive photos of seedling plantings and riverbank reclamation efforts.
* **Timeline Progression Steps:** Tracks reports through structured administrative pathways—from submission, to active inspection, to remediation or community victory logs.

### 2. Gemini AI Validation & Eco-Impact Mapping
Integrated with the server-side Gemini API (`gemini-3.5-flash`) to parse, verify, and tag incoming claims on the spot.
* **Auto-Classification:** Automatically detects the environmental category (e.g., Plastic Waste, Tree Planting & Reforestation).
* **Double-Weighted Indicators:** Automatically gauges severity (for hazards) or restoration impact scores (for positive conservation efforts) from 1 to 10.
* **AI-Verified Badging:** Minimizes manual triage, instantly highlighting high-priority hazards and celebrating green achievements.

### 3. Ecosystem Conservation & Restoration Hub
An interactive, gamified space dedicated exclusively to preserving our biosphere.
* **Gamified Virtual Seed Sower:** A fully offline-safe plant nursery simulator. Seedlings evolve from seed ➔ sprout ➔ sapling ➔ flowering plant ➔ giant canopy of shade depending on your watering rate! Gives users instant feedback on growth and calculates simulated sequestered atmospheric carbon.
* **Carbon Reduction Pledges:** Users commit to zero single-use plastic, weekly watering campaigns, or organic composting, and lock in points to increase their sequestration ledger.
* **Conservation Spotlight:** Active social directory highlighting tree plantings and beach cleanups, prompting positive peer feedback.

### 4. Eco-Guardians Ledger (Peer Coordination)
Provides a network directory for sector wardens to safely synchronize cleanup drives and conservation events.
* **Searchable Ledger:** Search peers dynamically by coordinates or warden handles.
* **Secure Connections:** Build cooperative connections to unlock collaborative milestones without exposing any private data.

### 5. Verified Rewards Pipeline
Redeeming green milestones for physical sustainable impacts.
* **Point Accrual:** Reporting a hazard gains standard points. Reporting positive conservation actions (like tree planting) yields a high-value bonus of **+25 points**!
* **Interactive Storefront:** Redeem citizen points for real-world merchant vouchers (organic stores, green transports, clean energy kits).
* **QR Verification:** Generates cryptographic mock-QR codes to verify vouchers directly at partner checkout lanes.

---

## ✨ Lucide Icon Legend

To represent missions, system statuses, and navigation sectors, Green Sphere utilizes a set of carefully selected icons from the `lucide-react` library:

| Icon | Import Name | Functional Destination & System Representation |
| :---: | :--- | :--- |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/tree-deciduous.svg" width="20" height="20" /> | `TreeDeciduous` | **Main Brand Logo / Canopy Monitor & Deforestation Tracking** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/flame.svg" width="20" height="20" /> | `Flame` | **Hot Spots, Soot Combustion, & Burning Garbage Alerts** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/map-pin.svg" width="20" height="20" /> | `MapPin` | **Spatial Locations & Biosphere Coordinates Mapping** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/shield-alert.svg" width="20" height="20" /> | `ShieldAlert` | **Verified Deforestation & Bio-crimonology Dispatch** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/trending-up.svg" width="20" height="20" /> | `TrendingUp` | **Global Environmental Recovery Curves** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/award.svg" width="20" height="20" /> | `Award` | **Warden Ranks, Milestones, & Citizen Achievements** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/gift.svg" width="20" height="20" /> | `Gift` | **Earned Eco-Vouchers & Partner Rewards Storefront** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/store.svg" width="20" height="20" /> | `Store` | **Local Sustainable Partners and Green Outlets** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/bell.svg" width="20" height="20" /> | `Bell` | **System Action Notices & Authority Milestone Alerts** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/search.svg" width="20" height="20" /> | `Search` | **Dynamic Filtering of Citizens Ledger and Bio-records** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/alert-triangle.svg" width="20" height="20" /> | `AlertTriangle` | **High Severity Incidents & Critical Bio-threats** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/sparkles.svg" width="20" height="20" /> | `Sparkles` | **Gemini AI Parsing, Structuring, & Automatic Analysis** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/line-chart.svg" width="20" height="20" /> | `LineChart` | **Hot Indicators, Alert Sectors, & Heatmaps Telemetry** |
| <img src="https://raw.githubusercontent.com/lucide-react/lucide/main/icons/users.svg" width="20" height="20" /> | `Users` | **Eco-Guardians Ledger, Friends List, and Team Actions** |

---

## 💻 Technical Implementation Details

```
├── app/
│   ├── api/
│   │   ├── gemini/          # Server-side Next.js route for gemini-3.5-flash AI analysis
│   │   └── reports/         # Dynamic API for creating, listing and resolving logs
│   ├── globals.css          # Tailwind CSS v4 variables configuration
│   ├── layout.tsx           # Global Root layout config with typeface pairings
│   └── page.tsx             # Main router assembling Lander & Interactive App
│── components/
│   ├── LandingView.tsx      # Landing page focusing on brand mission
│   └── MainDashboard.tsx    # Comprehensive dashboard interface supporting light/dark theme states
│── lib/
│   ├── db.ts                # In-memory robust environmental state engine with conservation seeds 
│   └── utils.ts             # Tailwind class merging functions (cn helper)
│── package.json             # App dependencies & run scripts
```

* **Tailwind CSS v4:** Dynamic components style layers switching seamlessly relative to `isDarkMode` state configurations.
* **Framer Motion Engine:** Immersive, staggered visual entrances for lists, cards, stats loops, and navigation panels.

Thank you for contributing to **Green Sphere**—let's preserve our biosphere together!
