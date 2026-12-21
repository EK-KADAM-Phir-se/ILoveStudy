# ILoveStudy – AI-Powered Learning & Examination Platform

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/Node.js-Backend-green?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-blue?style=for-the-badge&logo=postgresql" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma" />
  <img src="https://img.shields.io/badge/Redis-Caching-red?style=for-the-badge&logo=redis" />
  <img src="https://img.shields.io/badge/AI-Groq-orange?style=for-the-badge" />
</p>

<p align="center">
  An intelligent learning and examination platform designed to make competitive exam preparation more accessible, structured, and effective.
</p>

<p align="center">
  <a href="https://ilovestudy.in"><strong>Live Application</strong></a> •
  <a href="#features">Features</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#installation">Installation</a>
</p>

---

## Overview

**ILoveStudy** is a full-stack educational platform built to simplify competitive exam preparation through centralized study resources, AI-powered learning tools, and realistic examination experiences.

The platform brings together previous-year question papers, interactive practice sessions, automated evaluation, and AI-generated questions in one place.

Instead of switching between multiple websites and resources, students can access their preparation workflow through a single platform.

### Project Highlights

- **500+ active users** using the platform.
- **100+ previous-year question papers** covering multiple competitive examinations.
- AI-powered question generation using Groq.
- Realistic examination environment with section-based navigation and timed assessments.
- Automated answer evaluation and performance tracking.
- Optimized backend with PostgreSQL, Prisma ORM, and Redis caching.

## Features

### 1. Centralized Exam Preparation

Access organized previous-year question papers and practice resources for:

- JEE Main
- NEET
- SSC CGL
- GATE CS/IT

Students can prepare using a centralized collection of examination resources without searching across multiple platforms.

### 2. AI-Powered Question Generation

Integrated Groq AI to generate practice questions and support personalized learning.

- Generate questions using AI.
- Create additional practice material.
- Support structured question generation.
- Render mathematical expressions using KaTeX.
- Support visual question content through SVG diagrams.

### 3. Realistic Examination Environment

The platform provides an examination interface designed to simulate an actual competitive examination.

- Real-time examination timer.
- Section-wise question navigation.
- Configurable section restrictions.
- 15-minute section locking mechanism.
- Automated answer evaluation.
- Structured examination workflow.

### 4. Automated Evaluation

Students can evaluate their performance after attempting practice examinations.

- Automatic answer checking.
- Result calculation.
- Structured question and answer handling.
- Immediate performance feedback.

### 5. Student Dashboard

A centralized dashboard provides access to the platform's learning and examination features.

- Access study resources.
- Navigate examination workspaces.
- Manage practice sessions.
- Use integrated learning utilities.

### 6. Additional Learning Tools

- Integrated calculator.
- Mathematical expression rendering using KaTeX.
- SVG-based question diagrams.
- Responsive navigation and mobile-friendly drawers.
- Organized NTA and GATE preparation workspaces.

---

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 14, React, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Caching | Redis |
| AI Integration | Groq API |
| Mathematical Rendering | KaTeX |
| Authentication | Firebase Auth |
| Deployment | Utho Cloud |
| Version Control | Git, GitHub |

---

## Architecture

ILoveStudy follows a frontend-backend architecture with dedicated database and caching layers.

```mermaid
flowchart TD
    A[Student] --> B[Next.js Frontend]
    B --> C[Node.js / Express API]

    C --> D[Authentication]
    C --> E[Business Logic]

    E --> F[(PostgreSQL)]
    E --> G[Prisma ORM]
    E --> H[(Redis Cache)]
    E --> I[Groq AI API]

    I --> J[AI Generated Questions]
    F --> K[Exam Data and Results]
    H --> E

    J --> B
    K --> B
```

### System Components

**Frontend**
- Provides the student-facing interface.
- Handles examination navigation and dashboard interactions.
- Communicates with backend APIs.

**Backend**
- Handles API requests and business logic.
- Manages examination workflows and evaluation.
- Integrates AI-powered functionality.

**Database**
- PostgreSQL stores structured application data.
- Prisma ORM manages database interactions.

**Caching**
- Redis is used to improve data access efficiency and reduce repeated database operations.

**AI Layer**
- Groq API powers AI-based question generation.

---

## Project Structure

```text
ILoveStudy/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   └── ...
│
├── backend/
│   ├── src/
│   ├── ...
│
├── package.json
├── package-lock.json
└── README.md
```

The frontend and backend are maintained as separate application modules.

---

## Installation

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL
- Redis

### 1. Clone the Repository

```bash
git clone https://github.com/EK-KADAM-Phir-se/ILoveStudy.git

cd ILoveStudy
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Configure Frontend Environment

Create a `.env.local` file inside the frontend directory and configure the environment variables required by the application.

### 4. Start Frontend

```bash
npm run dev
```

### 5. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

Configure the backend environment variables, including database and service credentials, according to the backend configuration.

### 6. Start Backend

```bash
npm start
```

The frontend and backend can now run independently.

---

## Engineering Highlights

Some of the key engineering considerations behind ILoveStudy include:

- **Performance:** Redis caching to reduce repeated database operations.
- **Database Management:** PostgreSQL with Prisma ORM for structured data access.
- **Scalability:** Separation of frontend and backend responsibilities.
- **AI Integration:** External LLM integration for dynamic question generation.
- **User Experience:** Responsive interfaces and examination-focused navigation.
- **SEO:** Sitemap generation and structured metadata to improve discoverability.
- **Examination Integrity:** Section-based navigation and time restrictions.

---

## Impact

ILoveStudy was developed to address a practical problem faced by students preparing for competitive examinations: fragmented study resources and limited access to structured practice environments.

The platform has grown to support:

| Metric | Achievement |
|---|---:|
| Active Users | 500+ |
| PYQ Papers | 100+ |
| Exam Categories | 4 |
| AI Integration | Groq |

---

## Future Improvements

- Personalized AI-based study recommendations.
- Advanced analytics and performance insights.
- Adaptive question difficulty.
- More competitive examination categories.
- Improved learning progress tracking.
- Enhanced examination analytics.

---

## Contributors

Built with contributions from:

- **Raushan Kumar**
- **Abishek E**
- **Md Irfan Raj**

---

## Support the Project

If you find ILoveStudy useful:

- Give this repository a star.
- Share it with students preparing for competitive examinations.
- Report bugs or suggest improvements through GitHub Issues.
- Contribute through pull requests.

<p align="center">
  <strong>Built to make learning more accessible and effective.</strong>
  <br/>
  <a href="https://ilovestudy.in">Visit ILoveStudy</a>
</p>
