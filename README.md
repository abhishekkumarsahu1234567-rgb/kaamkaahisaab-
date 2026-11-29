# KaamKaHisaab
# 🇮🇳 KaamKaHisaab
live demo :- https://kaamkaahisaab-frontend.onrender.com
### Your Work. Your Record. Your Right.

**KaamKaHisaab** is a multilingual, voice-first wage tracking platform designed to help Indian workers record their daily work, track agreed wages, monitor payments received, and calculate pending wages.

Our goal is to make digital wage record-keeping simple, accessible, and understandable for workers across India, regardless of their language or technical background.

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [Supported Languages](#-supported-languages)
- [How It Works](#-how-it-works)
- [Technology Stack](#️-technology-stack)
- [Project Architecture](#️-project-architecture)
- [Installation and Setup](#️-installation-and-setup)
- [API Endpoints](#-api-endpoints)
- [Future Scope](#-future-scope--roadmap)
- [Our Vision](#-our-vision)
- [Project Information](#-project-information)

---

## 🚀 About the Project

Millions of workers depend on daily wages, temporary work, and informal employment. Keeping track of workdays, agreed payments, and money received can be difficult without a reliable record.

KaamKaHisaab provides a digital solution where workers can record their work using voice input or manual typing.

The platform helps workers maintain their work and payment history in one place.

## ❗ The Problem

Workers often face difficulties in maintaining accurate records of their daily work and earnings.

Some common challenges include:

- No proper record of daily work.
- Dependence on verbal wage agreements.
- Difficulty remembering agreed payment amounts.
- Confusion about payments received.
- Lack of clarity about pending wages.
- Language barriers when using digital applications.
- Limited access to simple digital record-keeping tools.

Workers need a simple and accessible way to maintain their work and payment records.

## 💡 Our Solution

KaamKaHisaab provides a multilingual voice-first platform that allows workers to record their daily work details through voice input or manual entry.

Workers can maintain details such as:

- Worker name
- Company or contractor name
- Employer or owner name
- Work location
- Type of work
- Work date
- Working hours
- Agreed wage
- Amount received
- Pending wage

The application calculates pending wages automatically.

**Pending Wage = Agreed Wage − Amount Received**

This helps workers understand how much they have earned, how much they have received, and how much is still pending.

---

## ✨ Key Features

### 🎙️ 1. Voice-Based Work Entry

- Record work details using voice input.
- Browser-based speech recognition.
- Enter work information without typing everything manually.
- Convert recognized speech into text for processing.

### 🌐 2. Multilingual Interface

The application provides a language selection option with 12 language choices to improve accessibility for Indian users.

### ✍️ 3. Manual Data Entry

Workers can also enter their work information using a structured manual form.

They can review and correct information before saving a record.

### 💰 4. Wage Calculation

The dashboard provides a summary of:

- Total agreed wages.
- Total payments received.
- Total pending wages.

Pending wages are calculated from the agreed and received amounts.

### 📋 5. Work History

- View previously saved work records.
- Review recorded work information.
- Check agreed, received, and pending payment amounts.

### 🏢 6. Work and Employer Details

The work details form supports information such as:

- Worker name.
- Company or contractor name.
- Owner or employer name.
- Work location.
- Type of work.
- Date and working hours.

### 🗄️ 7. Backend and Database Integration

- FastAPI backend.
- REST API integration.
- SQLAlchemy database models.
- SQLite database support.
- Pydantic request and response validation.

---

## 🌍 Supported Languages

KaamKaHisaab provides 12 language options:

| No. | Language |
|---|---|
| 1 | Hindi |
| 2 | English |
| 3 | Bhojpuri |
| 4 | Maithili |
| 5 | Marathi |
| 6 | Bengali |
| 7 | Gujarati |
| 8 | Punjabi |
| 9 | Tamil |
| 10 | Telugu |
| 11 | Kannada |
| 12 | Malayalam |

**Note:** Language interface translation and speech recognition are separate capabilities. Speech recognition availability depends on browser support. Bhojpuri and Maithili may use Hindi recognition fallback.

---

## 🔄 How It Works

### Step 1: Select Language
Choose your preferred language from the language selector.

### Step 2: Enter Work Details
Use voice input or manually enter the work information.

### Step 3: Review Information
Check the recognized or manually entered details before saving.

### Step 4: Calculate Wages
The application calculates pending wages using the agreed and received amounts.

### Step 5: Save Record
Submit the work record to the backend for database storage.

### Step 6: View Work History
Access saved records and review payment information through the dashboard.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Styling | CSS |
| Voice Input | Web Speech API |
| Backend | Python |
| Backend Framework | FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Data Validation | Pydantic |
| API Communication | REST API |
| API Documentation | Swagger UI |
| Containerization Setup | Docker |

---

## 🏗️ Project Architecture

```text
KaamKaHisaab/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── parser.py
│   │   └── database.py
│   │
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   │
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---
<img width="752" height="962" alt="image" src="https://github.com/user-attachments/assets/fc0ba034-a2d4-4708-8ef1-d4eaea406dd7" />
<img width="705" height="976" alt="image" src="https://github.com/user-attachments/assets/b40d329f-789b-48e0-93d7-e1596a77d913" />



## ⚙️ Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Python 3.12
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/abhishekkumarsahu1234567-rgb/kaamkaahisaab-.git

cd kaamkaahisaab-
```

### 2. Start the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Start the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

**Important:** Keep both backend and frontend servers running while using the local application.

---

## 🔌 API Endpoints

The backend provides REST API endpoints for work records and payment summaries.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API home |
| GET | `/api/health` | Check API health |
| POST | `/api/work/parse` | Parse work text |
| POST | `/api/work/records` | Create a work record |
| GET | `/api/work/records` | Retrieve work records |
| GET | `/api/payments/summary` | Retrieve payment summary |

Additional record-management or company-summary endpoints may be available in the running API. Check Swagger documentation at `/docs` for the exact current list.

---

## 📸 Application Screenshots

Screenshots of the working application will be added here.

Suggested screenshots:

1. Main dashboard.
2. Multilingual language selector.
3. Voice-based work entry.
4. Manual work details form.
5. Wage calculation summary.
6. Work history.

---

## 🔮 Future Scope & Roadmap

KaamKaHisaab currently provides a voice-first and multilingual wage tracking experience. In future versions, we aim to expand the platform with intelligent features, advanced payment tracking, analytics, and improved accessibility.

### 1. 🤖 AI-Powered Voice Extraction

- Improve automatic extraction of worker details from voice recordings.
- Identify company names, employer names, work locations, and work types.
- Understand regional accents and natural speaking patterns.
- Improve recognition of wage amounts and working hours.

### 2. 🌐 Advanced Multilingual Support

- Improve speech recognition for all supported Indian languages.
- Add more regional Indian languages.
- Improve Bhojpuri and Maithili speech recognition.
- Support better language-specific number and currency recognition.

### 3. 🏢 Company-Wise Payment Tracking

- Maintain separate payment histories for different companies and contractors.
- Track total agreed wages and payments received from each employer.
- Display company-wise pending payment summaries.
- Maintain employer-wise work records.

### 4. 📊 Advanced Analytics Dashboard

- Monthly and yearly earning reports.
- Total working hours and daily wage statistics.
- Payment trends and pending wage analysis.
- Visual charts for income and payment history.

### 5. 📄 Digital Reports and Record Export

- Download work history as PDF.
- Generate monthly wage statements.
- Export payment records in CSV or Excel format.
- Share work and payment summaries.

### 6. 🔔 Payment Reminders and Notifications

- Reminders for pending wages.
- Notifications when payment due dates arrive.
- Future WhatsApp and SMS notification integration.
- Payment follow-up reminders for workers.

### 7. 👥 Worker and Employer Platform

- Dedicated worker profiles.
- Employer and contractor dashboards.
- Better organization of worker and employer records.
- Secure access to individual work histories.

### 8. 🔐 Security and Scalability

- Secure user authentication and authorization.
- Data protection and privacy improvements.
- Cloud database integration.
- Scalable infrastructure to support more users.

### 9. 📱 Mobile Application

- Develop Android and iOS applications.
- Improve accessibility on low-end smartphones.
- Explore offline work-record entry.
- Synchronize saved records when internet connectivity returns.

### Our Long-Term Vision

Our long-term vision is to build a reliable digital wage management platform that helps workers maintain transparent records of their work and earnings.

We aim to make wage tracking simple, accessible, and understandable for workers across India, irrespective of their language or technical background.

**Note:** The features listed in this roadmap are planned enhancements and are not claimed as completed features in the current prototype.

---

## 🎯 Our Vision

We believe every worker deserves a clear record of their work and earnings.

KaamKaHisaab aims to reduce dependence on memory and informal wage records by providing a simple digital solution that workers can access in their preferred language.

**KaamKaHisaab — Every Worker Deserves a Record of Their Work.**

---

## 👨‍💻 Project Information

| Detail | Information |
|---|---|
| Project Name | KaamKaHisaab |
| Project Type | Voice-First Wage Tracking Platform |
| Developer | Abhishek Kumar Sahu |
| Primary Audience | Indian Workers |
| Repository | GitHub |

**GitHub Repository:**  
https://github.com/abhishekkumarsahu1234567-rgb/kaamkaahisaab-

---

## 📄 License

A license has not yet been specified for this repository.

---

<p align="center">
  <strong>KaamKaHisaab 🇮🇳</strong><br>
  Your Work. Your Record. Your Right.
</p>

A voice-first wage-recording prototype for daily-wage workers in India.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: FastAPI + SQLite + SQLAlchemy
- Voice: Browser Web Speech API (`hi-IN`) with text-entry fallback
- Local run: Docker Compose or separate frontend/backend terminals

## Run locally (without Docker)

### Backend
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://localhost:8000  
Swagger: http://localhost:8000/docs

### Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173

## Run with Docker
```bash
docker compose up --build
```
Frontend: http://localhost:5173  
API docs: http://localhost:8000/docs

## First demo
1. Open the app in Chrome or Edge.
2. Click **Hindi mein boliye** and allow microphone access.
3. Say something like: "Aaj meri mazdoori 600 rupaye thi aur mujhe 300 rupaye mile."
4. Review the extracted amounts.
5. Click **Confirm and save**. The record is saved to SQLite.

If browser speech recognition is unavailable, type the sentence into the text box and click **Analyze sentence**.

## Important prototype limitations
- Browser speech recognition support varies by browser and may require internet.
- The current parser is a rule-based demo parser, not a legal or payroll verification system.
- Always review and confirm amounts before saving.
- SQLite is used for a simple reproducible hackathon prototype. For public multi-user deployment, add authentication, authorization, backups, rate limiting, HTTPS, and a production database.
- Do not put API secrets in frontend code or commit `.env` files.
