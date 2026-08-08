# Portfolio Backend

Backend for **Shahd Khaled's Portfolio** — built with **Node.js, Express.js, and MongoDB (Mongoose)**.

- Saves contact form submissions to MongoDB
- Secure Admin login (bcrypt password hashing + JWT tokens)
- Admin dashboard at `/admin` to view, paginate, and delete messages
- Your existing portfolio (`index.html`, `style.css`, `script.js`) is served unchanged

---

## Project Structure

```
shahdkhaled.portifolio/
├── index.html                  (portfolio - unchanged except form id/name attributes)
├── style.css                   (portfolio - untouched)
├── script.js                   (portfolio - contact form now posts to /api/contact)
├── me.portifiolo.jpeg
└── backend/
    ├── server.js               entry point (connects DB, starts server)
    ├── app.js                  Express app (routes + middleware)
    ├── package.json
    ├── .env                    YOUR configuration (never commit this)
    ├── .env.example            template with explanations
    ├── config/
    │   └── db.js               MongoDB connection
    ├── models/
    │   ├── Message.js          contact messages
    │   └── Admin.js            admin account (hashed password)
    ├── controllers/
    │   ├── messageController.js
    │   └── adminController.js
    ├── routes/
    │   ├── messageRoutes.js
    │   └── adminRoutes.js
    ├── middleware/
    │   ├── auth.js             JWT protection for admin routes
    │   ├── validate.js         request validation helper
    │   ├── rateLimiter.js      anti-spam / anti-brute-force limits
    │   ├── sanitize.js         blocks MongoDB operator injection
    │   ├── notFound.js         404 handler
    │   └── errorHandler.js     central error handler
    ├── utils/
    │   ├── AppError.js
    │   └── catchAsync.js
    ├── scripts/
    │   ├── seedAdmin.js        creates the admin account (npm run seed)
    │   └── smokeTest.js        end-to-end API test (npm run test:api)
    └── public/admin/           the admin dashboard page
        ├── index.html
        ├── style.css
        └── app.js
```

---

## Prerequisites

- **Node.js** 18 or newer (already installed on your machine — v26)
- A **MongoDB database** — the easiest free option is MongoDB Atlas (cloud, no install)

---

## STEP 1 — Create a free MongoDB Atlas database

1. Go to <https://www.mongodb.com/cloud/atlas/register> and create a free account.
2. Click **"Create"** on a new cluster (the **M0 Free** tier is fine; it takes ~1–3 minutes to build).
3. In the **Database Access** tab, add a database user (e.g. username `portfolio` with a strong password). Remember these credentials.
4. In **Network Access**, click **Add IP Address** → **Allow access from anywhere** (`0.0.0.0/0`) so your laptop can connect.
5. Click **Connect** → **Drivers** → copy the connection string. It looks like:

   ```
   mongodb+srv://portfolio:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

---

## STEP 2 — Configure the environment file

Open `backend/.env` and fill in your MongoDB connection string:

```
MONGO_URI=mongodb+srv://portfolio:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority
```

Also set the admin credentials you want (used in Step 4):

```
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=put_a_strong_password_here
```

The JWT secret is already generated for you. In a real deployment, keep it secret and rotate it.

---

## STEP 3 — Install dependencies

Open a terminal in the `backend` folder and run:

```
cd backend
npm install
```

---

## STEP 4 — Create the admin account

```
npm run seed
```

This hashes your admin password and saves the account. (Safe to run again — it skips if the admin already exists.)

---

## STEP 5 — Start the server

```
npm start
```

or, during development (auto-restarts on file changes):

```
npm run dev
```

You should see:

```
MongoDB connected: cluster0-shard00-00.xxxxx.mongodb.net
Server running on http://localhost:5000
Portfolio:  http://localhost:5000
Dashboard:  http://localhost:5000/admin
```

---

## What you get

| URL                          | What it is                                                      |
| ---------------------------- | --------------------------------------------------------------- |
| `http://localhost:5000`      | Your portfolio (contact form now saves messages to MongoDB)     |
| `http://localhost:5000/admin`| Admin dashboard — log in, view messages, delete messages        |

To test the whole flow: open the portfolio, send yourself a contact message, then log into the dashboard and you will see it listed.

---

## REST API endpoints

| Method   | Endpoint                | Auth      | Description                                   |
| -------- | ----------------------- | --------- | --------------------------------------------- |
| `POST`   | `/api/contact`          | Public    | Save a contact form message                   |
| `GET`    | `/api/health`           | Public    | Health check                                  |
| `POST`   | `/api/admin/login`      | Public    | Login, returns a JWT token                    |
| `GET`    | `/api/admin/me`         | Bearer    | Current admin info (validates the token)      |
| `GET`    | `/api/messages`         | Bearer    | List messages (`?page=1&limit=10`)            |
| `GET`    | `/api/messages/:id`     | Bearer    | Get a single message                          |
| `DELETE` | `/api/messages/:id`     | Bearer    | Delete a message                              |

Example login request (Postman / curl):

```bash
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"your_password\"}"
```

Use the returned token in the `Authorization` header for protected routes:

```bash
curl http://localhost:5000/api/messages \
  -H "Authorization: Bearer <your-token>"
```

---

## Security features included

- **bcrypt** password hashing (never stored in plain text)
- **JWT** login tokens with expiry (default 7 days)
- **Rate limiting**: contact form (10/hour/IP), login (5/15min/IP), general API (100/15min/IP)
- **Helmet** security HTTP headers
- **Input validation** with express-validator (name, email, message, ids)
- **MongoDB operator-injection protection** (`$` and `.` keys stripped from JSON bodies)
- **10kb body size limit** and safe error responses (no stack traces leak)
- Admin routes are fully protected — the dashboard cannot be viewed without logging in

---

## Running the automated test (optional)

A smoke test runs the real server against an in-memory MongoDB and checks all 13 API behaviors:

```
npm run test:api
```

(First run downloads a MongoDB binary, ~800 MB, cached afterwards.)

---

## Troubleshooting

| Problem                                        | Fix                                                                 |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| `MONGO_URI is missing`                         | Fill in `backend/.env` (copy values from `.env.example`)             |
| `MongoServerSelectionError` / connection fails | Check the Atlas password is URL-encoded and IP access is `0.0.0.0/0` |
| `EADDRINUSE: port 5000`                        | Change `PORT` in `.env`, or close the app using the port             |
| Login returns 401                              | Run `npm run seed` again and use the credentials from your `.env`    |
