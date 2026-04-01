# Financial Dashboard

## Overview

The **Financial Dashboard** is a data-driven application developed as part of my **Data Science learning journey**. It provides users with a centralized platform to monitor and analyze their personal financial activities.

The dashboard helps track **income, expenses, transactions, and financial goals**, enabling users to better understand their spending behavior and make informed financial decisions.

This project demonstrates practical applications of **data analysis, visualization, and dashboard development** for personal finance management.

---

## Features

### 1. Overview Dashboard

* A high-level summary of the user’s financial status.
* Displays key financial metrics such as:

  * Total income
  * Total expenses
  * Current balance
  * Financial progress toward goals
  * Downloadable reports for current and previous months
* Visual charts for quick financial insights(income vs expenses).

### 2. Expenses Tracking

* Records and monitors all user expenses.
* Categorizes spending for better financial analysis.
* Helps identify major spending patterns.

### 3. Income Management

* Tracks all sources of income.
* Provides summaries and trends of income over time.

### 4. Transactions

* Maintains a complete transaction history.
* Includes details such as:

  * Date
  * Type (income/expense)
  * Category
  * Amount
* Enables better financial transparency and tracking.

### 5. Financial Goals

* Allows users to define and monitor savings goals.
* Tracks progress toward financial targets.
* Helps users stay motivated and manage budgets effectively.

---

## Project Purpose

This project was built to:

* Practice **data analysis and visualization techniques**
* Develop **interactive dashboards for real-world datasets**
* Understand **personal finance data modeling**
* Strengthen **data science project development skills**

---

## Technologies Used

### Core Frameworks and Languages
* Next.js
* TypeScript
* React

### Styling and UI Components
* Tailwind CSS
* Framer Motion
* Lucide React
* Recharts
* CLS-X & Tailwind Merge

### Backend and Data Management
* Mongoose
* BcryptJS
* Jose

### Utilities and Exporting
* jspdf & html2canvas

### Development tools
* ESLint
* PostCSS & AutoPrefixer
* Node.js

## Project Structure

```
financial-dashboard/
├── .env.local              # Local environment variables (API keys, DB URI)
├── .gitignore              # Files and folders ignored by Git
├── next.config.mjs         # Next.js configuration
├── package.json            # Project dependencies and scripts
├── tailwind.config.js      # Tailwind CSS styling configuration
├── tsconfig.json           # TypeScript configuration
├── src/
│   ├── app/                # Next.js App Router folders
│   │   ├── api/            # Backend API routes
│   │   │   ├── auth/       # Login/Register endpoints
│   │   │   ├── goals/      # Financial goals API
│   │   │   └── transactions/# Transaction history API
│   │   ├── dashboard/      # Main dashboard pages
│   │   ├── login/          # Login page
│   │   ├── register/       # Registration page
│   │   ├── globals.css     # Global styles and Tailwind imports
│   │   ├── layout.tsx      # Root layout component
│   │   └── page.tsx        # Landing/Home page
│   ├── components/         # Reusable UI components
│   │   ├── dashboard/      # Dashboard-specific components (Charts, Cards)
│   │   ├── goals/          # Goal tracking components
│   │   ├── layout/         # Shared layout components (Navbar, Sidebar)
│   │   └── transactions/   # Transaction list and form components
│   ├── context/            # React Context for global state (e.g., AuthProvider)
│   ├── lib/                # Utility functions and shared logic
│   │   ├── auth.ts         # Authentication utilities
│   │   └── mongodb.ts      # Database connection setup
│   ├── models/             # Mongoose database schemas
│   │   ├── Goal.ts         # Financial Goal schema
│   │   ├── Transaction.ts  # Transaction schema
│   │   └── User.ts         # User schema
│   └── middleware.ts       # Next.js edge middleware (Route protection)
└── node_modules/           # Installed dependencies (ignored)

```

---

## Future Improvements

* Budget planning module
* Predictive expense analysis using machine learning
* User authentication and multi-user support

---

## Contributing

Contributions, suggestions, and improvements are welcome. Feel free to fork the repository and submit pull requests.

---

## License

This project is for educational and learning purposes as part of my data science and web development journey.
