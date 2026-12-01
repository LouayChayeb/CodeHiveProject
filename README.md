# CodeHive

**A learning platform for computer-science students: a community forum to ask and answer technical questions, plus paid one-to-one sessions with tutors (chat, payment and video call).**

Built as a university team project with a **microservices architecture**: four backend services in **Go** and **Node.js**, a **Spring Cloud** gateway and service registry, and two **React** front ends.

![Go](https://img.shields.io/badge/Go-Gin%20%7C%20Fiber-00ADD8?logo=go&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![Spring](https://img.shields.io/badge/Spring%20Cloud-Gateway%20%7C%20Eureka-6DB33F?logo=spring&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?logo=stripe&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![AWS EC2](https://img.shields.io/badge/AWS-EC2-FF9900?logo=amazonwebservices&logoColor=white)

---

## What you can do on CodeHive

| As a… | You can… |
|---|---|
| **Student** (any signed-up user) | Sign up and log in · post questions on the forum and answer others · browse tutors · chat with a tutor in real time · pay for a session with Stripe · join a video call |
| **Tutor** | Everything a student can do · see the sessions students paid for in a tutor dashboard |
| **Admin** | Log in to a separate admin dashboard · review "become a tutor" requests and promote users to tutor · see all users |

**A typical paid session, step by step:**

1. A student opens the tutor list and starts a chat with a tutor (a WebSocket room).
2. From the chat, the student pays for a session. The payment service creates a **Stripe Checkout** session (EUR 25) that records the student, the tutor and the chat room.
3. Stripe sends the student back to `/payment-success`. The payment service checks the session with Stripe and saves the payment in MongoDB.
4. The tutor sees the payment in their dashboard, and both join the **video call**.

---

## Architecture

```mermaid
flowchart LR
    UI["Web app<br/>Next.js · :3000"]
    ADMIN["Admin dashboard<br/>React + Vite"]
    MEET["Video calls<br/>MiroTalk C2C · :8081"]

    GW["API Gateway<br/>Spring Cloud Gateway · :8050"]
    REG["Service registry<br/>Eureka · :8761"]

    AUTH["auth-ms<br/>Go + Gin · :9000"]
    BLOG["blog-ms<br/>Go + Fiber · :8000"]
    CHAT["chat-ms<br/>Go + Gin + WebSocket · :8090"]
    PAY["payment-ms<br/>Node + Express · :7000"]

    MDB[(MongoDB)]
    PG[(PostgreSQL)]
    STRIPE{{Stripe}}

    UI -->|REST /api/...| GW
    ADMIN -->|REST /api/auth/...| GW
    UI -->|WebSocket| CHAT
    UI -.->|link| MEET

    GW -->|/api/auth/**| AUTH
    GW -->|/api/blog/**| BLOG
    GW -->|/api/chat/**| CHAT
    GW -->|/api/payment/**| PAY

    AUTH -. register .-> REG
    BLOG -. register .-> REG
    CHAT -. register .-> REG
    PAY -. register .-> REG
    GW -. look up services .-> REG

    AUTH --> MDB
    CHAT --> MDB
    PAY --> MDB
    PAY --> STRIPE
    BLOG --> PG
```

**How a request travels:**

1. The front end calls the gateway, for example `GET http://localhost:8050/api/blog/blog`.
2. The gateway matches the path prefix (`/api/blog/**`), strips it (`StripPrefix=2`) and asks Eureka where `blog-ms` is running (`lb://blog-ms`).
3. The request reaches the forum service as `GET /blog`. That service reads PostgreSQL and answers.

Each backend service registers itself in **Eureka** when it starts: the Go services use [`hudl/fargo`](https://github.com/hudl/fargo) and the Node service uses `eureka-js-client`. So the gateway never hard-codes a service address. The one direct connection is the chat **WebSocket**, which goes straight to `chat-ms` on port 8090.

---

## Services

| Service | Folder | Stack | Port | Gateway path | Data |
|---|---|---|---|---|---|
| Service registry | [`registry-microservice`](registry-microservice) | Java 17, Spring Boot 3.4, Spring Cloud Netflix Eureka Server | 8761 | n/a | n/a |
| API gateway | [`gateaway-microservice`](gateaway-microservice) | Java 17, Spring Cloud Gateway (MVC), load balancer, Eureka client | 8050 | n/a | n/a |
| Auth & users | [`authBackend`](authBackend) | Go, Gin, JWT (24 h tokens), bcrypt, go-playground/validator | 9000 | `/api/auth/**` | MongoDB |
| Forum (posts & answers) | [`blogBackend`](blogBackend) | Go, Fiber, GORM | 8000 | `/api/blog/**` | PostgreSQL |
| Real-time chat | [`chat_with_tutor_back`](chat_with_tutor_back) | Go, Gin, gorilla/websocket (a hub with rooms; messages saved) | 8090 | `/api/chat/**` | MongoDB |
| Payments | [`tutoring_payment_ms`](tutoring_payment_ms) | Node.js, Express 5, Stripe Checkout, Mongoose | 7000 | `/api/payment/**` | MongoDB |
| Web app | [`user-interface`](user-interface) | Next.js 15, React 19, Tailwind CSS, next-themes | 3000 | n/a | n/a |
| Admin dashboard | [`adminDashboard`](adminDashboard) | React 19, Vite, Tailwind CSS, ApexCharts, Axios | Vite default | n/a | n/a |
| Video calls | [`student_tutor_meet`](student_tutor_meet) | MiroTalk C2C (WebRTC + Socket.IO), open source, see below | 8081 | n/a | n/a |

### Main API routes (through the gateway on `:8050`)

| Method | Path | What it does |
|---|---|---|
| POST | `/api/auth/users/signup` | Create an account (password hashed with bcrypt) |
| POST | `/api/auth/users/login` | Log in; returns a JWT valid 24 h |
| POST | `/api/auth/users/adminlogin` | Log in to the admin dashboard (`ADMIN` users only) |
| GET | `/api/auth/users/getAllTutors` | List tutors |
| POST | `/api/auth/sendRequest` | Ask to become a tutor |
| GET | `/api/auth/getAllRequests` | Admin: list tutor requests |
| PUT | `/api/auth/users/updateToTutor/:user_id` | Admin: promote a user to tutor |
| GET · POST · PUT | `/api/blog/blog` | List, create, update forum posts |
| GET | `/api/blog/blog/:id` · `/api/blog/author/:author_id` | One post · posts by an author |
| DELETE | `/api/blog/blogs/:id` | Delete a post |
| GET · POST | `/api/blog/response/:blog_id` · `/api/blog/response/create` | Read and add answers to a post |
| POST · GET | `/api/chat/ws/createRoom` · `/api/chat/ws/rooms` | Create and list chat rooms |
| GET | `/api/chat/ws/messages/:roomId` | Message history of a room |
| WebSocket | `ws://localhost:8090/ws/joinRoom/:roomId` | Join a room (direct to chat-ms) |
| POST | `/api/payment/create-payment-session` | Start a Stripe Checkout session |
| GET | `/api/payment/success` | Confirm the payment with Stripe and save it |
| GET | `/api/payment/my-payments` | Payments received by a tutor |

---

## Run it locally

### What you need

- **Go**, **Java 17** (the Maven wrapper is included), **Node.js** 18+
- **MongoDB** on `localhost:27017`
- **PostgreSQL** on `localhost:5432` with a database named `codehive` (user `postgres`, password `postgres`; change `blogBackend/.env` otherwise)
- A **Stripe test key** (`sk_test_...`) from your Stripe dashboard, only needed for payments

### Start the services (one terminal each, in this order)

The registry must be up first, because every service registers with it when it starts.

```bash
# 1. Service registry (Eureka) → http://localhost:8761
cd registry-microservice && ./mvnw spring-boot:run

# 2. Auth service → :9000
cd authBackend && cp .env.example .env && go run main.go

# 3. Forum service → :8000
cd blogBackend && cp .env.example .env && go run main.go

# 4. Chat service → :8090
cd chat_with_tutor_back && cp .env.example .env && go run ./cmd

# 5. Payment service → :7000
cd tutoring_payment_ms && npm install
printf "MONGODB_URL=mongodb://localhost:27017/codehive\nSTRIPE_SECRET_KEY=sk_test_your_key\n" > .env
node server.js

# 6. API gateway → :8050
cd gateaway-microservice && ./mvnw spring-boot:run

# 7. Web app → http://localhost:3000
cd user-interface && npm install && npm run dev

# 8. (optional) Admin dashboard
cd adminDashboard && npm install && npm run dev

# 9. (optional) Video calls → http://localhost:8081
cd student_tutor_meet && npm install && npm start
```

Open http://localhost:8761: you should see `AUTH-MS`, `BLOG-MS`, `CHAT-MS`, `PAYMENT-MS` and the gateway registered. Then open http://localhost:3000.

The web app's API addresses are all in `user-interface/.env` and point at `localhost`.

> **Admin account:** sign-up creates normal users. To log in to the admin dashboard, set the `usertype` field to `"ADMIN"` on a user in the `users` collection of the `AuthCluster` MongoDB database.

---

## Deployment on AWS EC2

In April 2025 we containerized the platform and ran it on an **AWS EC2** instance:

1. **Containerize.** Each backend service got its own Dockerfile: multi-stage `golang:1.20-alpine` builds for the Go services, and `eclipse-temurin:17` images for the Spring gateway and registry. A `docker-compose.yml` describes the whole stack.
2. **Build the images** with Docker.
3. **Run them on EC2.** From a terminal on the EC2 instance, we downloaded the images and started the containers there.

The deployment was done by hand from the instance's terminal, so no deployment scripts are in this repo, and the instance is no longer running. To build the images yourself:

```bash
# Go services: the Dockerfile compiles the code
docker build -t codehive-auth ./authBackend
docker build -t codehive-blog ./blogBackend
docker build -t codehive-chat ./chat_with_tutor_back

# Spring services: package the jar first, the Dockerfile copies target/*.jar
(cd registry-microservice && ./mvnw -q package -DskipTests) && docker build -t codehive-registry ./registry-microservice
(cd gateaway-microservice && ./mvnw -q package -DskipTests) && docker build -t codehive-gateway ./gateaway-microservice
```

---

## Project structure

```
CodeHive/
├── registry-microservice/   # Eureka server (Spring Boot)
├── gateaway-microservice/   # API gateway (Spring Cloud Gateway)
├── authBackend/             # users, JWT auth, tutor requests (Go + Gin, MongoDB)
├── blogBackend/             # forum posts and answers (Go + Fiber, PostgreSQL)
├── chat_with_tutor_back/    # WebSocket chat rooms (Go + Gin, MongoDB)
├── tutoring_payment_ms/     # Stripe payments (Node + Express, MongoDB)
├── user-interface/          # main web app (Next.js)
├── adminDashboard/          # admin web app (React + Vite)
├── student_tutor_meet/      # video calls (MiroTalk C2C)
├── docker-compose.yml       # stack used for the EC2 deployment, see "Known limitations"
└── .github/workflows/       # SonarCloud analysis on every push
```

---

## What we wrote vs. what we reused

- **Written by the team:** the four backend services, the gateway and registry setup, the platform pages (forum, tutors, chat, payment, tutor dashboard, profile) and their wiring to the APIs, and the admin dashboard's connection to the tutor-request and user APIs.
- **Reused open-source code:**
  - `user-interface` starts from the free [Startup Next.js template](https://github.com/NextJSTemplates/startup-nextjs) (MIT) for the layout and landing sections.
  - `adminDashboard` starts from the free MatDash React + Vite admin template for the layout and charts.
  - `student_tutor_meet` is [MiroTalk C2C](https://github.com/miroslavpejic85/mirotalkc2c) by Miroslav Pejić (AGPL-3.0), used for camera-to-camera calls.
- **External services:** Stripe (payments) and SonarCloud (code analysis in CI).

---

## Known limitations

- **`docker-compose.yml` no longer runs as-is**, because the code moved on after the April 2025 deployment. The payment service has no Dockerfile yet. The compose file points at `./gateway_microservice` (the folder is `gateaway-microservice`) and maps the chat service to 8080 (it listens on 8090). The services also register with Eureka at `localhost:8761`, which does not resolve inside containers. Use the local steps above.
- **No automated tests yet.** The CI workflow runs SonarCloud analysis only.
- The session price is fixed in code (EUR 25 in `tutoring_payment_ms`).
- The chat WebSocket goes straight to `chat-ms` instead of through the gateway.

---

## Team

University team project by **Louay Chayeb** ([@LouayChayeb](https://github.com/LouayChayeb)) and **[@Keskiidou](https://github.com/Keskiidou)**.
