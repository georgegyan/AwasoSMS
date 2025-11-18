# Awaso Academy International - School Management System

This is a **customized School Management System** built for **Awaso Academy International**, a private basic school in Ghana. It supports student enrollment, academic records, fee tracking, teacher management, and report generation.

---

## 📦 Features

- Student Registration & Profile Management
- Class Allocation (Nursery 1 to Basic 9)
- Terminal Report Generation (with grades and remarks)
- Fee Tracking & Receipt Generation
- Teacher Account Management & Payslip Generation
- Parent Portal (Login-based)
- Ghanaian Grading System:  
  - Excellent (90–100), Very Good (80–89), Good (70–79), Satisfactory (60–69), Average (50–59), Pass (40–49), Fail (0–39)

---

## 🎯 Current focus (this iteration)

For the next demo and development sprint, prioritize these core features (keep scope small and testable):

- Student Registration & Profile Management (create, edit, list)
- Class Allocation and basic class views
- Terminal Report Generation (grades, remarks, printable reports for each student)
- Fee Tracking & Receipt Generation (record payments, single receipt PDF download, CSV export)

These areas are considered "in-scope" for the MVP/demo and should be the focus of UI polish and testing.

## ⛔ Out of scope (skip for now)

To keep the demo fast and low-risk, intentionally skip these advanced/optional features for now:

- Streaming ZIP exports / large-export streaming (archiver)
- Background/queued export jobs and external storage (S3)
- Heavy monitoring/metrics and observability for exports
- Rework of notification integrations (Twilio / email) — they remain inert in dev
- Large-scale performance optimizations for exports

These can be re-enabled later if needed.

---

## 🧭 Demo: Quick walkthrough

Steps to prepare and demonstrate the Receipts UI and exports locally.

1. Ensure your environment variables are set (or create a `.env`):

```powershell
# Example minimal env
$env:DB_HOST = '127.0.0.1'
$env:DB_USER = 'root'
$env:DB_PASS = ''
$env:DB_NAME = 'awaso_academy'
$env:SESSION_SECRET = 'change_me'
```

2. Initialize DB and seed an admin user (if you haven't):

Use the provided `school.sql` to initialize your database, or run your own migration/seed scripts. Example (PowerShell):

```powershell
# import the SQL into your MySQL database (adjust connection details as needed)
# mysql -u root -p awaso_academy < school.sql
```

3. Start the app and open the Receipts page:

```powershell
npm start
# Open http://localhost:3000/admin/receipts in your browser
```

4. Create demo payments:

Use the admin UI to record a few payments, or create them via the API:

```powershell
#$ create a payment via API (adjust student_id)
$body = @{ student_id=1; amount_paid=100; payment_method='cash'; notes='Demo' } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:3000/api/fees/pay -Method Post -Body $body -ContentType "application/json"
```

5. Demo the features in order:

- Load `/admin/receipts` and show pagination.
- Click "Export CSV" to download receipts CSV.
- Click a single "Download" link to open a PDF receipt.
 - (Optional) Select a receipt and click the single "Download" link to get a PDF receipt.

Notes:
- The project ships with single-file PDF receipt downloads and CSV export for receipts.



## 🧱 Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: MySQL
- **Frontend**: HTML + CSS + EJS (Embedded JavaScript)
- **Authentication**: Session-based login
- **Template Engine**: EJS

---

## 📁 Project Structure
