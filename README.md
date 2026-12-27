# 🏏 Krikbuzz Live – Real-Time Cricket Match Centre

Krikbuzz Live is a full-stack cricket match management application designed to manage cricket matches, update live scores, and display ball-by-ball commentary.

## 🚀 Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Axios

**Backend**
- Java
- Spring Boot
- Spring Data JPA
- REST APIs
- WebSocket

**Database**
- MySQL

## ✨ Features

- Create and manage cricket matches.
- View match details.
- Update live cricket scores.
- Track overs and team scores.
- Ball-by-ball commentary.
- Record runs, wickets, wides, no-balls, byes and leg-byes.
- Store match information in MySQL.
- Backend REST API integration.
- WebSocket support.

## 📂 Project Structure

```text
Krikbuzz/
│
├── backend/
│   └── krikbuzz/
│       ├── src/
│       ├── pom.xml
│       └── mvnw
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/banaganiswapna666/Krikbuzz-Live.git
```

### 2. Set up the MySQL database

Create a database:

```sql
CREATE DATABASE krikbuzz_db;
```

Configure your database username and password in:

`backend/krikbuzz/src/main/resources/application.properties`

Example configuration:

```properties
server.port=8081
spring.datasource.url=jdbc:mysql://localhost:3306/krikbuzz_db
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

### 3. Run the backend

Open a terminal:

```bash
cd backend/krikbuzz
```

Run:

```bash
.\mvnw.cmd spring-boot:run
```

Backend URL: `http://localhost:8081`

### 4. Run the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## 🎯 Project Objective

The main objective of Krikbuzz Live is to provide a simple and user-friendly platform for managing cricket matches and following live match updates.

## 👩‍💻 Developer

**Banagani Swapna**

GitHub: https://github.com/banaganiswapna666

## 📌 Repository

https://github.com/banaganiswapna666/Krikbuzz-Live

---

*Developed as a full-stack web development project.*
