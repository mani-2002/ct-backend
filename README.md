# CurvvTech Backend

A Node.js + Express + MongoDB backend for managing **users, devices, logs, and analytics**.  
Supports **JWT authentication**, **rate limiting**, **background jobs**, and **Dockerized deployment**.

---

## 🚀 Features

- **Authentication**
  - `POST /auth/register` → Register new user
  - `POST /auth/login` → Login with email & password, returns JWT

- **Device Management**
  - `POST /devices` → Register a device
  - `PUT /devices/:id` → Update device info
  - `DELETE /devices/:id` → Delete device

- **Data & Analytics**
  - `POST /devices/:id/logs` → Create a log entry
  - `GET /devices/:id/logs?limit=10` → Fetch last N logs
  - `GET /devices/:id/usage?range=24h` → Fetch aggregated usage

- **Advanced**
  - **Rate limiting** → 100 requests/min per user
  - **Background job** → Auto-deactivate device if `last_active_at > 24h`
  - **Unit tests** → Using Jest
  - **Dockerized** → Easy setup with Docker + MongoDB

---

## 📦 Tech Stack

- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **JWT Authentication**
- **Docker** + **Docker Compose**
- **Jest** (for testing)
- **Express-rate-limit** (for throttling)

---

## ⚙️ Setup (Local Development)

### 1. Clone Repo
```bash
git clone https://github.com/your-username/curvvtech-backend.git
cd curvvtech-backend
# ct-backend
# ct-backend
