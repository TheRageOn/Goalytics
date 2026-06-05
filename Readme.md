# ⚽ Football Prediction App

A full-stack football prediction platform where users can predict football match results, earn points based on prediction accuracy, and compete on a global leaderboard.

The application fetches football competitions and match data automatically from a football API and calculates user scores after matches are completed.

---

## 🚀 Features

### 👤 User Features

- User registration and authentication
- Secure login system
- View available football competitions
- Browse upcoming football matches
- Predict match results before kickoff
- Two prediction modes:
  - **Match Result Prediction (W1/X/W2)**
    - Correct prediction: +2 points

  - **Exact Score Prediction**
    - Correct score: +10 points

- View personal prediction history
- View earned points
- Compete on leaderboard

---

## ⚽ Prediction System

Users can predict matches before they start.

### Prediction Types

### 1. Match Result Prediction

Users choose:

- W1 → Home team wins
- X → Draw
- W2 → Away team wins

Points:

```
Correct Result = +2 Points
Wrong Result = 0 Points
```

---

### 2. Exact Score Prediction

Users enter:

```
Home Team Score
Away Team Score
```

Example:

Prediction:

```
Argentina 2 - 1 Brazil
```

If the final result matches:

```
Correct Score = +10 Points
```

---

## 🔄 Automatic Match System

The application integrates with a football API.

The system automatically:

- Fetches football competitions
- Fetches tournament fixtures
- Updates match status
- Updates live scores
- Detects completed matches
- Calculates user points automatically

---

## 🏆 Leaderboard System

Users are ranked based on total points.

Example:

| Rank | User   | Points |
| ---- | ------ | ------ |
| 1    | User A | 120    |
| 2    | User B | 110    |
| 3    | User C | 95     |

---

# 🏗️ Tech Stack

## Frontend

- Next.js
- React
- Tailwind CSS

## Backend

- Node.js
- Express.js

## Database

- MongoDB
- Mongoose

## Authentication

- JWT Authentication
- Password Hashing

## External Services

- Football API (Match and Competition Data)

---

# 📂 Project Structure

```
Football-Prediction-App

│
├── frontend
│   ├── Next.js Application
│   ├── Components
│   ├── Pages
│   └── Services
│
├── backend
│   ├── Express Server
│   ├── Controllers
│   ├── Routes
│   ├── Models
│   ├── Services
│   └── Middleware
│
└── README.md
```

---

# 🔌 Main Backend Modules

## Authentication

Handles:

- User registration
- Login
- JWT verification

---

## Competition Module

Handles:

- Fetching competitions
- Storing tournament data

---

## Match Module

Handles:

- Match fixtures
- Match status
- Live score updates

---

## Prediction Module

Handles:

- Creating predictions
- Validating predictions
- Locking predictions before kickoff

---

## Scoring Module

Handles:

- Comparing predictions with final results
- Awarding points
- Updating leaderboard

---

# 🔁 Application Flow

```
User
 |
 | Login
 ↓
Next.js Frontend
 |
 ↓
Express API
 |
 ↓
MongoDB Database


Football API
 |
 ↓
Express Backend
 |
 ↓
Match Updates
 |
 ↓
Prediction Evaluation
 |
 ↓
Leaderboard Update
```

---

# 🔐 Environment Variables

Backend:

```
PORT=
MONGO_URI=
JWT_SECRET=
FOOTBALL_API_KEY=
```

Frontend:

```
NEXT_PUBLIC_API_URL=
```

---

# ⚙️ Installation

## Clone Repository

```
git clone <repository-url>
```

---

## Backend Setup

```
cd backend

npm install

npm run dev
```

---

## Frontend Setup

```
cd frontend

npm install

npm run dev
```

---

# 📌 Future Improvements

- Live match notifications
- Friend challenges
- Private prediction leagues
- User achievements
- Prediction streak rewards
- Mobile application version

---

## 👨‍💻 Author

Football Prediction App
