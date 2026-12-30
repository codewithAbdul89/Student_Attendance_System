# Student Attendance Management System

A full-stack web application for managing academic sections, courses, students, and daily attendance records. Built with **HTML5/Bootstrap 5**, **Node.js + Express**, and **MySQL**.

---

## Features

- **Dashboard (`index.html`):** Live summary counts for Students, Courses, Sections, Attendance Logs, Present, Absent, and Late/Leave records.
- **Sections Management (`sections.html`):** Add, view, search, edit, and delete sections with foreign-key protection.
- **Courses Management (`courses.html`):** Add, view, search, edit, and delete courses.
- **Students Management (`students.html`):** Register, view, search, edit, and delete students linked to sections.
- **Attendance Management (`attendance.html`):** Mark daily attendance (`Present`, `Absent`, `Late`, `Leave`), add remarks, filter by course/status/keyword, edit, and delete records.

---

## Project Structure

```text
student-attendance-system/
├── backend/
│   ├── node_modules/
│   ├── .env                 # Local environment config (not committed)
│   ├── db.js                # MySQL connection pool
│   ├── package.json
│   ├── package-lock.json
│   └── server.js            # Express REST API & routes
├── frontend/
│   ├── index.html           # Dashboard
│   ├── students.html        # Students CRUD
│   ├── courses.html         # Courses CRUD
│   ├── sections.html        # Sections CRUD
│   └── attendance.html      # Attendance CRUD & filters
├── database/
│   └── student_attendance_backup.sql
└── README.md
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- MySQL Community Server & MySQL Workbench
- A modern web browser (Chrome, Edge, Firefox)

---

## Setup Instructions

### 1. Import the Database
1. Open **MySQL Workbench** and connect to your local MySQL server.
2. Go to **Server** → **Data Import** → **Import from Self-Contained File**.
3. Select `database/student_attendance_backup.sql` and click **Start Import**.
   *(Alternatively, run `mysql -u root -p < database/student_attendance_backup.sql` in a terminal.)*

### 2. Configure the Application User (Optional)
If creating the dedicated least-privilege database user:
```sql
CREATE USER IF NOT EXISTS 'attendance_app'@'localhost' IDENTIFIED BY 'StrongPass123!';
GRANT SELECT, INSERT, UPDATE, DELETE ON student_attendance_db.* TO 'attendance_app'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Configure Backend Environment Variables
Create a `.env` file inside the `backend/` folder:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=attendance_app
DB_PASSWORD=your_password_here
DB_NAME=student_attendance_db
```
*(Replace `your_password_here` with the password configured for your MySQL user.)*

### 4. Install Dependencies & Start the Backend
```bash
cd backend
npm install
npm start
```
You should see:
```text
Backend running on http://localhost:5000
```

### 5. Open the Frontend
Open `frontend/index.html` using VS Code **Live Server** (or serve the `frontend/` folder directly via Express). Ensure `API_BASE` in the frontend HTML files matches your backend port (e.g., `http://127.0.0.1:5000/api`).

---

## Authentication / Login Details

Login/authentication is **not implemented** in this version of the project (single-admin academic demo scope).

---

## Submission Checklist

- [x] Project source-code folder (`frontend/` and `backend/`)
- [x] MySQL database export/backup file (`database/student_attendance_backup.sql`)
- [x] Project report (DOCX/PDF)
- [x] Screenshots of working frontend and database operations
- [x] `README.md` with setup instructions