# PowerSense AI

[![PowerSense AI CI](https://github.com/RAVINDUWEERASINGHE2002/PowerSense-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/RAVINDUWEERASINGHE2002/PowerSense-AI/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.165-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-Reverse%20Proxy-009639?logo=nginx&logoColor=white)
![Pytest](https://img.shields.io/badge/Pytest-Automated%20Tests-0A9EDC?logo=pytest&logoColor=white)

**PowerSense AI** is a containerized full-stack energy monitoring and temperature-based electricity consumption prediction web application built with **React**, **FastAPI**, **MySQL**, **scikit-learn**, **Nginx**, and **Docker Compose**, backed by automated **Pytest** testing and a **GitHub Actions** CI pipeline.

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Problem Statement](#2-problem-statement)
3. [Project Objectives](#3-project-objectives)
4. [Key Features](#4-key-features)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture](#6-system-architecture)
7. [Architecture Diagram](#7-architecture-diagram)
8. [Frontend and Backend Integration](#8-frontend-and-backend-integration)
9. [Database Architecture](#9-database-architecture)
10. [Machine Learning Workflow](#10-machine-learning-workflow)
11. [Linear Regression Model Explanation](#11-linear-regression-model-explanation)
12. [External Weather API Integration](#12-external-weather-api-integration)
13. [REST API Endpoint Documentation](#13-rest-api-endpoint-documentation)
14. [Project Folder Structure](#14-project-folder-structure)
15. [Local Installation Instructions](#15-local-installation-instructions)
16. [Environment Variable Configuration](#16-environment-variable-configuration)
17. [Docker and Docker Compose Setup](#17-docker-and-docker-compose-setup)
18. [Database Initialization](#18-database-initialization)
19. [Automated Testing](#19-automated-testing)
20. [GitHub Actions CI Pipeline](#20-github-actions-ci-pipeline)
21. [AWS Deployment Progress](#21-aws-deployment-progress)
22. [Security Practices](#22-security-practices)
23. [Current Limitations](#23-current-limitations)
24. [Future Improvements](#24-future-improvements)
25. [Author Information](#25-author-information)

---

## 1. Introduction

PowerSense AI combines full-stack web engineering, relational data persistence, an educational Linear Regression forecasting workflow, live meteorological data fetching, and container-based DevOps practices into a reproducible multi-service application. Users can calculate daily, weekly, and monthly appliance electricity usage, store and retrieve household appliances in MySQL, and request live weather-driven energy consumption estimates through a single dashboard.

---

## 2. Problem Statement

Households often lack visibility into how individual appliances contribute to daily and monthly kilowatt-hour (kWh) electricity consumption, as well as how ambient temperature fluctuations relate to energy demand. At the same time, deploying multi-tier web and ML applications reliably across development and server environments requires consistent containerization, reverse proxying, environment configuration, and automated verification.

---

## 3. Project Objectives

- Build a clean React + Vite dashboard connected to a FastAPI REST backend using Axios.
- Persist appliance power ratings in a MySQL 8.4 database via SQLAlchemy and PyMySQL.
- Train an educational Linear Regression model in Google Colab, export its learned parameters, and serve predictions through FastAPI.
- Integrate live ambient temperature data from the Open-Meteo REST API for real-time prediction requests.
- Containerize all services with Docker, Nginx reverse proxy, custom Docker networking, and persistent volumes using Docker Compose.
- Automate API validation and Docker image build verification using Pytest and GitHub Actions.

---

## 4. Key Features

- **Electricity Consumption Calculator**: Computes daily (`(watts * hours) / 1000`) and monthly (`daily * 30`) energy consumption in kWh via `POST /api/calculate`, while displaying daily, weekly (`daily * 7`), and monthly totals on the dashboard.
- **Appliance Management**: Saves appliance names and wattage ratings (`POST /api/appliances`) to MySQL and retrieves saved records (`GET /api/appliances`) into the dashboard table.
- **ML Energy Prediction**: Predicts daily energy consumption (kWh) from temperature inputs within `24°C–35°C` using exported Linear Regression parameters (`POST /api/predict`).
- **Live Weather-Driven Prediction**: Fetches current temperature for Colombo (`6.93°N, 79.85°E`) from Open-Meteo and returns an immediate energy estimate (`GET /api/predict/live`).
- **Interactive Swagger API Docs**: Automatically generated OpenAPI/Swagger UI available at `/docs`.
- **Containerized Multi-Service Stack**: Multi-stage React/Nginx frontend container, Python 3.14 FastAPI backend container, and MySQL 8.4 container with health checks and persistent storage.
- **Automated Testing & CI**: Five Pytest endpoint/validation tests and automated Docker image builds triggered on push, pull request, and manual dispatch.

---

## 5. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite 8, Axios | Interactive single-page dashboard and HTTP client |
| **Reverse Proxy** | Nginx (`nginx:alpine`) | Serves production static assets and proxies `/api/` requests |
| **Backend** | Python 3.14, FastAPI, Uvicorn, Pydantic | REST API, request validation, OpenAPI/Swagger docs |
| **Database** | MySQL 8.4, SQLAlchemy 2, PyMySQL | Relational storage for saved appliances and connection pooling |
| **Machine Learning** | scikit-learn, pandas, NumPy, Google Colab | Linear Regression training notebook and JSON parameter export |
| **External API** | Open-Meteo Forecast API (`requests`) | Live `temperature_2m` weather data for Colombo |
| **Testing** | Pytest, FastAPI `TestClient`, HTTPX | Automated API and validation testing |
| **DevOps & CI** | Docker, Docker Compose, GitHub Actions, Linux/Ubuntu, AWS EC2 (in progress) | Multi-container orchestration, automated testing, and build verification |

---

## 6. System Architecture

PowerSense AI follows a three-tier containerized architecture connected over a bridge network (`powersense-network`):

1. **Presentation & Proxy Tier (`powersense-frontend`)**: Built in two stages using `node:22-alpine` (Vite production build) and served by `nginx:alpine`. Nginx delivers the React SPA on port `80` (mapped to `127.0.0.1:8080`) and forwards all `/api/` requests internally to `http://powersense-backend:8000`.
2. **Application & ML Tier (`powersense-backend`)**: Runs FastAPI via Uvicorn on port `8000` (mapped to `127.0.0.1:8001`). Handles input validation with Pydantic, performs energy math, executes Linear Regression inference from `backend/model.json`, fetches live temperatures from Open-Meteo, and queries MySQL via SQLAlchemy.
3. **Data Tier (`powersense-mysql`)**: Runs `mysql:8.4` on port `3306` (mapped to `127.0.0.1:3307`) with `mysqladmin ping` health checks, a persistent Docker volume (`powersense-data`), and automatic schema initialization from `database/init.sql` on fresh setups.
4. **CI Pipeline (GitHub Actions)**: Independently verifies backend Pytest suites and builds both backend and frontend Docker images on every commit and pull request.

---

## 7. Architecture Diagram

```mermaid
flowchart LR
    User["User Browser"]
    CI["GitHub Actions CI\n(Pytest + Docker Build)"]
    Weather["Open-Meteo Weather API\n(api.open-meteo.com)"]

    subgraph DockerHost["Docker Compose Host (Network: powersense-network)"]
        subgraph FrontendContainer["powersense-frontend (nginx:alpine | 127.0.0.1:8080 -> 80)"]
            ReactApp["React + Vite SPA\n(Axios Client)"]
            Nginx["Nginx Reverse Proxy\n(/ -> SPA, /api/ -> Backend)"]
        end

        subgraph BackendContainer["powersense-backend (python:3.14-slim | 127.0.0.1:8001 -> 8000)"]
            FastAPI["FastAPI + Uvicorn\nREST API & Validation"]
            MLModel["ML Predictor\n(ml_model.py + model.json)"]
        end

        subgraph DBContainer["powersense-mysql (mysql:8.4 | 127.0.0.1:3307 -> 3306)"]
            MySQL[("MySQL Database\n(powersense_db)")]
            Volume[("Docker Volume\n(powersense-data)")]
        end
    end

    User -->|"HTTP :8080"| Nginx
    Nginx -->|"Serves static build"| ReactApp
    ReactApp -->|"Axios /api/*"| Nginx
    Nginx -->|"Proxy pass :8000"| FastAPI
    FastAPI -->|"Reads slope & intercept"| MLModel
    FastAPI -->|"HTTPS GET current temp"| Weather
    FastAPI -->|"SQLAlchemy + PyMySQL :3306"| MySQL
    MySQL ---|"Persists /var/lib/mysql"| Volume
    CI -.->|"Tests backend & builds images"| BackendContainer
    CI -.->|"Builds frontend image"| FrontendContainer
```

---

## 8. Frontend and Backend Integration

The React application (`frontend/src/App.jsx`) switches its Axios base URL automatically based on the Vite runtime mode:

```javascript
const API_URL = import.meta.env.DEV
  ? "http://127.0.0.1:8001"
  : "";
```

- **Local Development (`npm run dev`)**: Vite serves the UI on port `5173`, and Axios sends requests directly to `http://127.0.0.1:8001` (permitted by FastAPI's `CORSMiddleware` for `http://localhost:5173` and `http://127.0.0.1:5173`).
- **Docker / Production Build (`nginx:alpine`)**: `API_URL` resolves to `""` (same origin). Browser requests to `/api/...` hit Nginx on port `8080`, and `frontend/nginx.conf` proxies `/api/` to `http://powersense-backend:8000` with `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto` headers.

---

## 9. Database Architecture

- **Engine**: MySQL `8.4` (`powersense_db` database, `utf8mb4` character set)
- **ORM / Driver**: SQLAlchemy `create_engine(..., pool_pre_ping=True)` with `URL.create(drivername="mysql+pymysql", ...)` in `backend/database.py`
- **Persistence**: Mounted to `/var/lib/mysql` using the named Docker volume `powersense-data`
- **Schema (`appliances` table)**:

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY`, `AUTO_INCREMENT`, `NOT NULL` | Unique appliance identifier |
| `name` | `VARCHAR(100)` | `NOT NULL` | Appliance name |
| `power_watts` | `FLOAT` | `NOT NULL` | Power rating in Watts |

---

## 10. Machine Learning Workflow

The machine learning pipeline separates offline experimentation in Google Colab from lightweight runtime inference in FastAPI:

1. **Dataset Preparation (`backend/ML/PowerSense_AI_Training.ipynb`)**: Defines a 12-point synthetic dataset mapping ambient temperature (`24°C` to `35°C`) to daily energy consumption (`3.1` to `8.4 kWh`).
2. **Train/Test Split**: Splits data with `train_test_split(X, y, test_size=0.25, random_state=42)` (9 training samples, 3 test samples).
3. **Model Training**: Fits `sklearn.linear_model.LinearRegression()` on temperature (`X_train`) and energy (`y_train`).
4. **Parameter Export**: Extracts `model.coef_[0]` and `model.intercept_` and exports them to `model.json`.
5. **Runtime Inference (`backend/ml_model.py`)**: Loads `backend/model.json` at startup without requiring `scikit-learn` during request handling, enabling fast, deterministic REST predictions.

---

## 11. Linear Regression Model Explanation

The deployed predictor implements simple univariate Linear Regression:

$$\text{Predicted Energy (kWh)} = \max\left(0,\; \text{round}(\text{slope} \times T + \text{intercept},\; 2)\right)$$

Where:
- **Input Feature ($T$)**: Ambient temperature in `°C`, constrained by Pydantic validation in `backend/main.py` to the training domain `24 <= temperature <= 35`.
- **Target Variable**: Estimated daily electricity consumption in `kWh`.
- **Exported Parameters (`backend/model.json`)**:
  - `algorithm`: `"Linear Regression"`
  - `slope`: `0.4914804469273744`
  - `intercept`: `-8.76215083798883`

> **Educational Scope & Honesty Note:** This model was trained in Google Colab using a **small 12-row synthetic sample dataset** (`temperature` 24–35°C, `energy_kwh` 3.1–8.4) for educational and portfolio demonstration purposes. Although the notebook reports `MAE = 0.0872` and `R² = 0.9980` on its 3-point synthetic test split, those metrics reflect the synthetic linear relationship only and do **not** represent real-world household validation or production forecasting accuracy.

---

## 12. External Weather API Integration

`backend/weather.py` fetches live temperature data from the [Open-Meteo](https://open-meteo.com/) public forecast API (no API key required):

- **Endpoint**: `https://api.open-meteo.com/v1/forecast`
- **Query Parameters**: `latitude=6.93`, `longitude=79.85` (Colombo, Sri Lanka), `current=temperature_2m`
- **Timeout**: `10` seconds
- **Error Handling (`GET /api/predict/live`)**:
  - Returns HTTP `503` (`"Weather API unavailable"`) if `requests.RequestException`, `KeyError`, or `ValueError` occurs.
  - Returns HTTP `422` (`"Temperature outside model training range"`) if the live temperature falls outside `24°C–35°C`.

---

## 13. REST API Endpoint Documentation

Interactive API documentation is served automatically by FastAPI at `http://127.0.0.1:8001/docs` (Swagger UI) and `/redoc`.

| Method | Endpoint | Request Body / Params | Response Summary | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | None | `{"message": "PowerSense AI Backend"}` | `200` |
| `GET` | `/api/health` | None | `{"status": "healthy"}` | `200` |
| `GET` | `/api/version` | None | `{"version": "1.0.0"}` | `200` |
| `GET` | `/api/project` | None | `{"name": "PowerSense AI"}` | `200` |
| `POST` | `/api/calculate` | `{"watts": float (>0), "hours": float (0..24)}` | `{"daily_energy": float, "monthly_energy": float}` | `200`, `422` |
| `POST` | `/api/appliances` | `{"name": str (1..100), "watts": float (>0)}` | `{"message": "Appliance saved successfully"}` | `201`, `422` |
| `GET` | `/api/appliances` | None | List of `{"id": int, "name": str, "power_watts": float}` | `200` |
| `POST` | `/api/predict` | `{"temperature": float (24..35)}` | `{"temperature": float, "predicted_energy": float, "unit": "kWh", "algorithm": "Linear Regression"}` | `200`, `422` |
| `GET` | `/api/predict/live` | None | `{"location": "Colombo", "temperature": float, "predicted_energy": float, "unit": "kWh", "algorithm": "Linear Regression", "weather_source": "Open-Meteo"}` | `200`, `422`, `503` |

---

## 14. Project Folder Structure

```text
PowerSense-AI/
├── .github/
│   └── workflows/
│       └── ci.yml                       # GitHub Actions CI (Pytest + Docker builds)
├── backend/
│   ├── ML/
│   │   └── PowerSense_AI_Training.ipynb # Google Colab Linear Regression notebook
│   ├── tests/
│   │   └── test_main.py                 # Pytest automated FastAPI tests (5 tests)
│   ├── .dockerignore                    # Excludes .venv, .env, caches, and ML notebook from image
│   ├── .env.example                     # Backend environment variable template
│   ├── Dockerfile                       # Python 3.14-slim backend container image
│   ├── database.py                      # SQLAlchemy engine & MySQL URL builder
│   ├── main.py                          # FastAPI application & REST endpoints
│   ├── ml_model.py                      # Linear Regression inference loader
│   ├── model.json                       # Exported slope & intercept parameters
│   ├── requirements-dev.txt             # Runtime + test dependencies (pytest, httpx)
│   ├── requirements.txt                 # Production Python dependencies
│   ├── test_connection.py               # Standalone MySQL connectivity check script
│   └── weather.py                       # Open-Meteo current temperature client
├── database/
│   └── init.sql                         # Idempotent MySQL schema initialization script
├── frontend/
│   ├── public/                          # Static public assets
│   ├── src/
│   │   ├── assets/                      # Starter image/SVG assets
│   │   ├── App.css                      # Dashboard dark-theme styling
│   │   ├── App.jsx                      # React dashboard components & Axios API calls
│   │   ├── index.css                    # Global CSS styles
│   │   └── main.jsx                     # React entry point
│   ├── .dockerignore                    # Excludes node_modules, dist, .env from image
│   ├── .gitignore                       # Frontend-specific ignore rules
│   ├── Dockerfile                       # Multi-stage Node 22 build -> Nginx Alpine runtime
│   ├── eslint.config.js                 # ESLint configuration
│   ├── index.html                       # HTML shell
│   ├── nginx.conf                       # Nginx SPA routing & /api/ reverse proxy config
│   ├── package-lock.json
│   ├── package.json
│   └── vite.config.js
├── .env.example                         # Root Docker Compose environment variable template
├── .gitignore                           # Repository-wide ignore rules for secrets & artifacts
├── compose.yaml                         # Multi-container orchestration (MySQL, FastAPI, Nginx/React)
└── README.md                            # Project documentation
```

---

## 15. Local Installation Instructions

### Prerequisites

- **Python 3.12+** (CI and Docker use Python 3.14)
- **Node.js 22+** and **npm**
- **MySQL 8.x** running locally (or via Docker)

### 1. Clone the Repository

```bash
git clone https://github.com/RAVINDUWEERASINGHE2002/PowerSense-AI.git
cd PowerSense-AI
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Linux / macOS:** `source .venv/bin/activate`
- **Windows PowerShell:** `.\.venv\Scripts\Activate.ps1`

Install dependencies and configure `backend/.env` (see [Section 16](#16-environment-variable-configuration)), then run FastAPI:

```bash
pip install -r requirements-dev.txt
uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

Verify database connectivity (optional):

```bash
python test_connection.py
```

### 3. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 16. Environment Variable Configuration

Real `.env` files are excluded from Git. Create them from the provided example templates using **UTF-8 encoding**:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

### Root `.env` (used by `compose.yaml` for MySQL container initialization)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `DB_USER` | Application MySQL username | `powersense_user` |
| `DB_PASSWORD` | Application MySQL password | `change_this_db_password` |
| `MYSQL_ROOT_PASSWORD` | MySQL root password | `change_this_root_password` |

### `backend/.env` (used by `backend/database.py` and `compose.yaml`)

| Variable | Description | Docker Compose Value | Local Host Value |
| :--- | :--- | :--- | :--- |
| `DB_HOST` | MySQL hostname | `powersense-mysql` | `localhost` (or `127.0.0.1` for Docker MySQL) |
| `DB_PORT` | MySQL TCP port | `3306` | `3306` (or `3307` for Docker MySQL) |
| `DB_USER` | MySQL username | Matches `.env` | Matches local MySQL user |
| `DB_PASSWORD` | MySQL password | Matches `.env` | Matches local MySQL password |
| `DB_NAME` | Target database | `powersense_db` | `powersense_db` |

> **Windows PowerShell Note:** Avoid redirecting text into `.env` with `>` or `Out-File` without `-Encoding utf8NoBOM`, because Windows PowerShell defaults to UTF-16LE with BOM, which causes `python-dotenv` (`UnicodeDecodeError`) and Docker Compose to fail reading `.env`.

---

## 17. Docker and Docker Compose Setup

### 1. Prepare Environment Files

Create `.env` and `backend/.env` from `.env.example` and `backend/.env.example` as described above.

### 2. Create External Docker Network and Volume

`compose.yaml` references an external bridge network (`powersense-network`) and an external persistent volume (`powersense-data`) so database data survives container rebuilds. Create them once before the first startup:

```bash
docker network create powersense-network
docker volume create powersense-data
```

### 3. Build and Start Services

```bash
docker compose up --build -d
```

### 4. Access the Running Services

- **Web Dashboard (Nginx + React):** `http://127.0.0.1:8080`
- **FastAPI Backend (Direct):** `http://127.0.0.1:8001`
- **Swagger API Documentation:** `http://127.0.0.1:8001/docs`
- **MySQL Database (Host Mapped):** `127.0.0.1:3307`

### 5. Useful Management Commands

```bash
docker compose ps
docker compose logs -f
docker compose down   # Stops and removes containers without deleting powersense-data
```

---

## 18. Database Initialization

The file [`database/init.sql`](database/init.sql) provides an idempotent schema initialization script using `CREATE DATABASE IF NOT EXISTS` and `CREATE TABLE IF NOT EXISTS`:

- **With Docker Compose (Fresh Volume):** `compose.yaml` mounts `./database` read-only into `/docker-entrypoint-initdb.d`. When `powersense-data` is empty, MySQL automatically creates `powersense_db` and the `appliances` table. When `powersense-data` already contains data, MySQL skips entrypoint initialization scripts and preserves all existing records.
- **Manual Initialization (Existing or Local MySQL):**

```bash
mysql -h 127.0.0.1 -P 3307 -u <DB_USER> -p < database/init.sql
```

Running `database/init.sql` does not drop tables or overwrite existing rows.

---

## 19. Automated Testing

Backend unit and API validation tests live in [`backend/tests/test_main.py`](backend/tests/test_main.py) and use FastAPI's `TestClient`:

1. `test_health` — Verifies `GET /api/health` returns `200` and `{"status": "healthy"}`.
2. `test_calculate_energy` — Verifies `POST /api/calculate` (`1000 W`, `2 h`) returns `daily_energy: 2` and `monthly_energy: 60`.
3. `test_invalid_energy_input` — Verifies negative watts returns HTTP `422`.
4. `test_ml_prediction` — Verifies `POST /api/predict` (`temperature: 30`) returns `200`, non-negative energy, and `"Linear Regression"`.
5. `test_invalid_temperature` — Verifies out-of-range temperature (`100°C`) returns HTTP `422`.

Run the test suite from `backend/`:

```bash
python -m pytest tests -v
```

Run frontend linting and production build verification from `frontend/`:

```bash
npm run lint
npm run build
```

---

## 20. GitHub Actions CI Pipeline

The workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs automatically on every `push`, `pull_request`, and manual `workflow_dispatch`:

1. **`backend-test` job (`ubuntu-latest`)**:
   - Checks out repository code and sets up Python `3.14`.
   - Injects non-sensitive CI test environment variables (`ci_user`, `ci_test_password`, `powersense_db`).
   - Installs `backend/requirements-dev.txt` and executes `python -m pytest tests -v`.
2. **`docker-build` job (`needs: backend-test`)**:
   - Builds `powersense-backend:ci` from `./backend`.
   - Builds `powersense-frontend:ci` from `./frontend`.
   - Lists and verifies built images with `docker images`.

---

## 21. AWS Deployment Progress

Practical Linux, Docker, and cloud infrastructure preparation steps completed so far:

- Provisioned an **AWS EC2 Ubuntu** instance and configured **SSH** remote access.
- Practiced Ubuntu Linux CLI administration, package management, and remote shell workflows.
- Installed **Docker** and **Docker Compose** on the AWS EC2 instance.
- Cloned the **PowerSense-AI** GitHub repository onto the EC2 instance.

**Current Status (Work in Progress):**
- Final production application deployment on AWS EC2 (configuring `.env` secrets on EC2, exposing Nginx via EC2 security groups / HTTPS, and running the live stack in the cloud) is **not completed yet**.
- Automated Continuous Deployment (CD) from GitHub Actions to AWS EC2 is **not implemented yet**.

---

## 22. Security Practices

- **Secret Exclusion**: `.gitignore` ignores `.env`, `.env.*` (while keeping `.env.example` and `backend/.env.example`), `*.pem`, `*.key`, `*.ppk`, SSH keys, `.aws/`, database backups (`powersense-backup.sql`, `*-backup.sql`, `*.dump`), virtual environments, and `node_modules/`.
- **Clean Docker Contexts**: `backend/.dockerignore` and `frontend/.dockerignore` prevent `.env` files, `.venv/`, `node_modules/`, and `.git/` from being copied into container images.
- **Localhost Port Binding**: `compose.yaml` binds host ports to `127.0.0.1` (`127.0.0.1:8080`, `127.0.0.1:8001`, `127.0.0.1:3307`) rather than `0.0.0.0`.
- **SQL Injection Prevention**: Database operations in `backend/main.py` use SQLAlchemy parameterized queries (`text(... VALUES (:name, :watts))`).
- **Input Validation**: FastAPI + Pydantic `Field` constraints enforce positive wattage, valid daily hours (`0–24`), appliance name length (`1–100`), and model temperature domain (`24–35°C`).
- **Least-Privilege CI**: `.github/workflows/ci.yml` sets `permissions: contents: read` and uses dummy test credentials.

---

## 23. Current Limitations

- The Linear Regression model uses a 12-point synthetic dataset with temperature as the sole feature (`24°C–35°C`) and is intended only as an educational prototype.
- Live weather prediction in `backend/weather.py` uses fixed coordinates for Colombo (`latitude=6.93, longitude=79.85`) without user-selectable locations.
- Appliance management currently supports creating and listing appliances, without update or delete endpoints yet.
- Saved appliances are loaded manually via the **Load Appliances** button rather than automatically on page load.
- Cloud deployment on AWS EC2 and automated CD are still in progress.

---

## 24. Future Improvements

- Train and evaluate regression/time-series models on real historical household consumption datasets with additional features (humidity, appliance count, day of week).
- Add city/coordinate selection for Open-Meteo live predictions.
- Add `PUT` / `DELETE` endpoints and auto-fetch appliances on initial dashboard mount.
- Add database-mocked Pytest coverage for `/api/appliances` and `/api/predict/live`.
- Complete AWS EC2 deployment with TLS/HTTPS (e.g., Let's Encrypt) and add a GitHub Actions CD workflow.

---

## 25. Author Information

- **Author:** R L Weerasinghe
- **GitHub:** [RAVINDUWEERASINGHE2002](https://github.com/RAVINDUWEERASINGHE2002)
- **Repository:** [https://github.com/RAVINDUWEERASINGHE2002/PowerSense-AI](https://github.com/RAVINDUWEERASINGHE2002/PowerSense-AI)
- **Email:** 23it0546@itum.mrt.ac.lk
