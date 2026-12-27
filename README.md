# VYORA – Smart Business, Simplified

**Empowering Small Businesses Through Smart Technology**

A smart business management platform designed to simplify everyday operations for small businesses and shop owners.

---

## 🚀 About VYORA

VYORA is a smart, AI-powered business management platform designed to help small businesses manage their daily operations from one centralized dashboard.

Small shop owners often struggle with manual inventory tracking, sales calculations, expense management, and customer records. VYORA aims to simplify these activities through an easy-to-use digital platform.

From managing products and recording sales to tracking expenses and customer transactions, VYORA brings essential business operations together in one place.

**Tagline:** Smart Business, Simplified.

## 🎯 Problem Statement

Small businesses frequently face challenges such as:

- Manual inventory and stock management.
- Difficulty tracking daily sales and expenses.
- Scattered customer information.
- Time-consuming business calculations.
- Limited visibility into business performance.

VYORA addresses these challenges by providing a centralized and accessible business management solution.

## ✨ Key Features

### 1. Business Registration and Authentication
- Individual business registration.
- Login and authentication.
- JWT-based authentication.
- Business-specific account access.

### 2. Smart Dashboard
- Daily sales overview.
- Expense tracking.
- Estimated profit calculation.
- Total product statistics.
- Weekly sales and expense charts.
- Low-stock alerts.

### 3. Inventory Management
- Add and manage products.
- Track available stock.
- Monitor product quantities.
- Identify low-stock products.

### 4. Sales Management
- Record sales transactions.
- Track sales information.
- Automatically update inventory quantities.

### 5. Expense Management
- Record business expenses.
- Monitor daily spending.
- View expense information.

### 6. Customer Management
- Maintain customer records.
- Organize customer information.

### 7. Udhaar Management
- Track outstanding customer payments.
- Record customer payment collections.
- Monitor remaining balances.

### 8. AI Business Assistant
- AI-powered conversational assistance.
- API integration using Adaption.
- Support for multilingual interactions.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT) |
| AI Integration | Adaption API |
| Development Tools | VS Code, Git, GitHub, OxCode |
| Deployment | Render |

## 🏗️ Project Architecture

```text
                 VYORA
                   |
          React + Vite Frontend
                   |
             REST API Calls
                   |
           Node.js + Express
                   |
             JWT Authentication
                   |
              MongoDB
                   |
       Business Data Management
                   |
       Adaption-powered AI Assistant
```

## 📂 Project Structure

```text
VYORA/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── config/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account or MongoDB instance
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/thrisha-reddy880/VYORA.git
```

```bash
cd VYORA
```

### Step 2: Setup Backend

```bash
cd backend
npm install
```

Configure the backend environment variables in a `.env` file according to the backend configuration.

Required configuration includes:
- MongoDB connection string.
- JWT secret.
- Server port.
- Adaption API credentials for AI functionality.

Never upload `.env` files or API keys to GitHub.

Start the backend:

```bash
npm run dev
```

### Step 3: Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file and configure the backend API URL:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### Step 4: Access the Application

Open the local development URL displayed by Vite, usually:

```text
http://localhost:5173
```

## 🌐 Live Deployment

**Live Application:**  
https://vyora-frontend-gzc5.onrender.com

**Backend API:**  
https://vyora-backend-a5rp.onrender.com

**GitHub Repository:**  
https://github.com/thrisha-reddy880/VYORA

## 🤖 AI Integration – Adaption

VYORA integrates Adaption for API key access and AI-powered functionality.

The AI assistant helps make business information and assistance more accessible through conversational interactions.

## 💻 Development with OxCode

OxCode was used as part of the development workflow to generate frontend and backend project files and support application development.

## 🔮 Future Enhancements

- Voice-based business assistance.
- Advanced sales forecasting.
- AI-powered inventory recommendations.
- Automated business reports.
- Invoice generation and download.
- WhatsApp notifications.
- More regional language support.
- Advanced business analytics.

## 🌟 Expected Impact

VYORA aims to make digital business management more accessible to small businesses by reducing manual effort, improving organization, and providing useful business insights.

## 👩‍💻 Project Information

**Project:** VYORA – Smart Business, Simplified  
**Category:** AI-Powered Business Management  
**Hackathon:** Rack It Up 2026  
**Developer:** Thrisha Reddy(Team Lead) ,Ch.Veda Sri, S.Durga Malleswari

---

**VYORA – Smart Business, Simplified.**

Making everyday business management smarter and easier.
