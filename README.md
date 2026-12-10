# MediFind Fullstack

A local medicine finder with separate **Pharmacy Owner** and **Customer** accounts. Pharmacy owners manage their medicine listings, prices, and stock. Customers search listings, compare prices, and view pharmacy contact details.

## Features

- Role-specific registration and sign-in.
- Pharmacy dashboard for adding, updating, and deleting medicine listings.
- Stock quantity controls; zero stock is shown as out of stock.
- Customer dashboard with medicine, brand, and category search.
- Customer results sorted by price and showing pharmacy address, phone, and email.
- Password hashing, signed login tokens, role checks, and owner-scoped listing permissions.

## Requirements

- Node.js 20 or newer and npm.
- MongoDB Community Server running locally, or a MongoDB connection string.

## Configure and run

Start MongoDB first. In `backend`, copy `.env.example` to `.env`. Create a random JWT secret in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value into `JWT_SECRET` in `backend/.env`. The secret must be at least 32 characters. Keep `.env` private and do not commit it.

In the first VS Code terminal:

```powershell
cd backend
npm install
npm start
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`. Keep both terminals open while using the app. If port 5000 is already in use, stop the other backend process with `Ctrl+C` before starting another.

## Use the app

1. Open Sign In and choose **Sign in as Pharmacy** or **Sign in as Customer**.
2. Select **Create an account** to register. Pharmacy registration also asks for the pharmacy name, contact phone, and address.
3. Pharmacy owners add listings with a price and stock quantity. Use Edit to change listing details, prices, or stock; use Delete to remove a listing.
4. Customers search by medicine name, brand, or category. Results are ordered from lowest to highest price and include stock and pharmacy contact information.

Prices are numeric values entered in the local currency used by the pharmacy. This demo does not process payments.

## API

- `POST /api/auth/register` — create a Pharmacy or Customer account.
- `POST /api/auth/login` — sign in with the selected role; returns a bearer token.
- `GET /api/pharmacy/listings` — list the signed-in pharmacy's records.
- `POST /api/pharmacy/listings` — add a listing.
- `PUT /api/pharmacy/listings/:id` — update an owned listing.
- `DELETE /api/pharmacy/listings/:id` — delete an owned listing.
- `GET /api/medicines?q=...` — customer search and price comparison.
- `GET /api/health` — check API availability.

Pharmacy listing endpoints require a Pharmacy account. Medicine search requires a Customer account. A pharmacy owner cannot modify another owner's listings.

## Tests and build

With MongoDB running, test the API using the separate `medifind_test` database:

```powershell
cd backend
npm test
```

To select another dedicated test database, set `MONGODB_TEST_URI` before running tests. Tests add records to that database; do not use a database containing data you need.

Build the frontend:

```powershell
cd frontend
npm run build
```

This project is intended for local use and demonstration, not public deployment.
