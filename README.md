# StayEase

StayEase is a full-stack, Airbnb-inspired booking platform with its own calm,
editorial visual identity. Guests can discover and save stays, book available
dates, manage trips, and leave reviews after completed stays. Hosts can publish
and manage properties with multi-image uploads.

## Stack

- React, React Router, Axios, Context API, React Hook Form, Tailwind CSS
- Node.js, Express, MongoDB, Mongoose
- JWT in secure HTTP-only cookies, bcrypt, Multer, Cloudinary
- Vite frontend, Vercel-ready client, Render-ready API

## Run locally

1. Install dependencies:

   ```bash
   npm run install:all
   ```

2. Copy environment files:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. Add your MongoDB URI, JWT secret, and Cloudinary credentials to
   `backend/.env`.

4. Start both applications:

   ```bash
   npm run dev
   ```

5. To add the curated sample stays as real, bookable MongoDB documents:

   ```bash
   npm --prefix backend run seed
   ```

The frontend runs at `http://localhost:5173` and the API at
`http://localhost:5000`.

## API overview

| Area | Routes |
| --- | --- |
| Auth | `/api/auth/register`, `/login`, `/logout`, `/me`, `/profile` |
| Listings | `/api/listings`, `/api/listings/:id`, `/api/listings/mine` |
| Bookings | `/api/bookings`, `/api/bookings/:id/cancel` |
| Reviews | `/api/reviews`, `/api/reviews/:id` |
| Wishlist | `/api/wishlist`, `/api/wishlist/:listingId` |

The discovery page includes curated demo stays when the API is unavailable or
the database is empty, so the interface can be evaluated before database setup.
Creating accounts, bookings, wishlists, profiles, and host listings requires
the configured API.

## Deployment

- Deploy `frontend/` to Vercel and set `VITE_API_URL` to the Render API URL.
- Deploy `backend/` to Render and set all variables from `backend/.env.example`.
- Set `CLIENT_URL` to the Vercel origin. Multiple origins can be comma-separated.
- Use MongoDB Atlas for `MONGO_URI` and Cloudinary for image storage.
