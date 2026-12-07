# TRUSTORA AI — Brand Content You Can Prove Before You Publish

> **Intelligent Pre-Publication Brand Governance Platform**  
> Round 1 Submission | Problem Statement by Inkloom AI | We Code Coders  
> **Team TRUSTORA:** Shreya Kotalwar | Dhanashri Dilip Bhakare | Pooja Kankhar  
> *D Y Patil College of Engineering, Akurdi, Pune*

---

## 🌟 Executive Overview & Core Manifesto

**TRUSTORA AI** is an enterprise pre-publication governance platform that verifies whole marketing campaigns (across Instagram, websites, Facebook, email newsletters, and Indic regional advertising like Marathi) against **ONE approved source of truth** before anything goes live.

### Core Philosophy: Human-Controlled Intelligence
> **AI suggests. Humans decide. Systems execute.**  
> AI can **never** automatically approve or publish campaigns. Critical discrepancies block the **Pre-Publish Gate** until authorized human approvers sign off.

---

## 🚀 The 3 Signature Innovations

1. **Claim Passport & Fact Change Ripple System:**
   - Every approved brand guideline, price point, technical spec, and claim is issued an immutable **Claim Passport ID** (e.g. `CP-PRC-101`, `CP-CLM-309`) with source document, line number, owner, and versioning.
   - **Fact Change Ripple:** When an approved price, spec claim, or forbidden term is updated, the engine scans all active campaigns across channels and automatically demotes affected campaigns to `Changes_Requested` with mandatory re-review flags.

2. **Intent-Lock Rewriting Studio:**
   - Before suggesting copy fixes, the engine extracts the creator's **marketing goal, target audience, call-to-action, and brand tone**.
   - Surgically replaces **only** the violating price or claim while locking the creator's hook, accompanied by a verified **Intent Preservation Score (0–100%)**.
   - Three human-in-the-loop actions: **Accept Suggestion**, **Edit Manually**, or **Dismiss Suggestion**.

3. **Cryptographically Chained Digital Trust Receipts:**
   - One-page proof certificate issued exclusively after human managerial sign-off.
   - Encodes a **TruthDNA SHA-256 canonical content hash**, parent receipt hash linkage, approved Claim Passports validated, and AI & privacy disclosure notice.
   - High-fidelity **downloadable PDF** and an independent **Public Verification Ledger** (`/verify-receipt/:receiptId`).

---

## 🏗️ Architecture & Technology Stack

| Tier | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM v6, Lucide Icons, Recharts Analytics, Framer Motion |
| **Backend** | Node.js, Express.js, MongoDB Atlas & Mongoose, JWT Auth, bcryptjs, Multer Uploads, PDFKit, Crypto SHA-256 |
| **AI Service** | Python 3.13, FastAPI, OpenCV Image Contrast / WCAG, Indic / Marathi NLP, Privacy Masker |
| **Data Engine** | Hybrid Mongoose / Unified Data Store (zero-friction demo persistence + Atlas synchronization) |

---

## 💻 Quickstart & Running the Application

### 1. Prerequisites
- **Node.js** v18+ installed
- **Python** 3.10+ installed (for AI service)
- **MongoDB** (Local instance or MongoDB Atlas cluster connection string)

---

### 2. Configure Environment Files

Before starting each service, copy the provided `.env.example` templates:

```powershell
# In root project directory
Copy-Item "backend\.env.example" "backend\.env"
Copy-Item "frontend\.env.example" "frontend\.env"
Copy-Item "ai-service\.env.example" "ai-service\.env"
```

Configure your credentials in `backend\.env`:
- `MONGODB_URI`: Your MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/trustora` or Atlas cluster)
- `JWT_SECRET`: A secure random string for JWT session signing

---

### 3. Start the Backend Server (Terminal 1)
```powershell
cd backend
npm install
npm run dev
```
*Backend API runs on `http://localhost:5001` (Health check: `http://localhost:5001/api/health`)*

---

### 4. Start the Frontend Application (Terminal 2)
```powershell
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173` (or next available port e.g. 5174/5175)*

---

### 5. Start the Python FastAPI AI Service (Terminal 3 - Optional)
```powershell
cd ai-service
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
*AI service runs on `http://localhost:8000` (Docs: `http://localhost:8000/docs`)*

---

## 🎭 Preloaded Demo Workspace: TechNova Global

Click the **"Load TechNova Demo"** button on the top navigation bar or log in with any of the 4 demo personas:

| Role | Name | Email | Password | Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Shreya Kotalwar | `admin@technova.io` | `password123` | Brand Governance Lead & Team Lead |
| **Reviewer** | Dhanashri Bhakare | `reviewer@technova.io` | `password123` | Lead Brand Compliance Reviewer |
| **Creator** | Pooja Kankhar | `creator@technova.io` | `password123` | Campaign Creator & AI Engineer |
| **Approver** | Dr. Evelyn Reed | `approver@technova.io` | `password123` | Chief Brand Officer & Signatory |

### Preloaded TechNova Scenario (Deliberate Collisions to Test):
1. **Cross-Channel Price Conflict:**
   - Instagram Story claims: **20% OFF**
   - Website Hero claims: **40% OFF** (with banned word "cheap")
   - Marathi Regional Ad claims: **५०% सवलत (50% OFF)**
   - *Result: Flagged as Critical Cross-Channel Collision blocking Pre-Publish Gate.*
2. **Unapproved Hardware Claim:**
   - Email newsletter claims: **"Lasts 7 days battery"**
   - Approved Specification (`CP-CLM-309`): **"up to 48 hours"**
   - *Result: Intent-Lock proposes 48-hour correction while locking enterprise durability appeal (97% Intent Preservation Score).*
3. **Approved Campaign & Trust Receipt:**
   - Pre-sealed campaign with Trust Receipt **`TR-2026-98104`** ready for immediate verification and PDF download.

---

## 🛡️ Six-Layer Trust Stack (Slide 7)

```mermaid
flowchart LR
    A["TruthDNA\n(Content Hash)"] --> B["Context Recovery AI\n(Intent & Source)"]
    B --> C["Manipulation Tracker\n(Edit History)"]
    C --> D["Change Impact\n(Fact Ripple)"]
    D --> E["Claim Verifier\n(Proof or Unverified)"]
    E --> F["Digital Trust Passport\n(Trust Receipt)"]
```

---

## 📑 Verification & Compliance Checklist

- [x] Complete public marketing website (10 pages)
- [x] JWT Authentication & 4 RBAC Roles (Admin, Creator, Reviewer, Approver)
- [x] Knowledge Base with Claim Passports (`CP-XXXX`)
- [x] Fact Change Ripple Engine with impact simulation
- [x] Multi-format campaign uploads (Text, PNG, JPG, PDF, DOCX)
- [x] 15 Detection Categories (Price, Date, Claims, Banned Lexicon, WCAG, Tone, Marathi NLP, etc.)
- [x] Cross-Channel Consistency Matrix
- [x] Intent-Lock Rewriting Studio with 0–100% Preservation Score
- [x] Human Pre-Publish Approval Gate (AI cannot auto-approve)
- [x] Downloadable PDF Trust Receipts via PDFKit
- [x] Public Trust Receipt Verification Ledger (`/verify-receipt`)
- [x] Guideline Health and interactive Recharts visualizations
- [x] Privacy masking and AI disclosure logs
- [x] Immutable audit trail with SHA-256 tamper hashes
- [x] Pre-seeded TechNova Demo Workspace

## Latest Project Improvements

- Improved project documentation.
- Updated project architecture details.
- Added feature descriptions.
- Updated project information.
