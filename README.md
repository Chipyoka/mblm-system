# Multi-Branch Library Management System (MBLMS)

## 🧠 Tech Stack

* **Frontend:** React (Vite) + Axios
* **Backend:** Node.js + Express.js
* **Database:** MySQL (via mysql2 or Sequelize)
* **Utilities:** QR Code (qrcode), Nodemailer (email alerts)

---

## 📁 Project Structure

```
mblm-system/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Book.js
│   │   ├── Branch.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   ├── branchRoutes.js
│   │   └── transactionRoutes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookController.js
│   │   └── transactionController.js
│   ├── utils/
│   │   ├── qr.js
│   │   └── mailer.js
│   ├── server.js
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── Books.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── QRScanner.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env
│
├── database/
│   └── schema.sql
│
├── README.md
└── .gitignore
```

---

## 📂 Folder Purpose Summary

| Folder                   | Purpose                                                |
| ------------------------ | ------------------------------------------------------ |
| **backend/config/**      | Database and service configurations                    |
| **backend/models/**      | Define database tables and relationships               |
| **backend/routes/**      | Define API endpoints                                   |
| **backend/controllers/** | Handle business logic and DB interactions              |
| **backend/utils/**       | Utility functions like QR generation and email sending |
| **frontend/pages/**      | React page views (Dashboard, Books, Login)             |
| **frontend/components/** | Reusable UI elements (Navbar, QR Scanner)              |
| **frontend/src/api.js**  | Axios setup for backend API calls                      |
| **database/**            | Contains SQL schema for MySQL setup                    |
| **README.md**            | Basic project documentation                            |
| **.env**                 | Environment variables for backend & frontend           |
