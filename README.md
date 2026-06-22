# AI Travel Planner

A full-stack web app that uses an AI agent to generate a complete day-by-day travel
itinerary and budget estimate based on a user's destination, trip length, budget
level, and interests. Built as a take-home engineering assessment.

## Project Overview

Users sign up, log in, and submit a trip form (destination, number of days, budget
level, interests). An LLM agent generates a structured itinerary and a cost
breakdown. Users can edit the itinerary (add/remove activities, regenerate a
specific day with custom instructions), get AI hotel suggestions, and — as a
custom feature — generate an AI-powered smart packing list tailored to their
destination and interests.

## Tech Stack (and why)

The assessment suggested Next.js + Node/Express + MongoDB. I used:

- **Next.js 14 (App Router)** for both frontend *and* backend, using Next.js API
  Routes instead of a separate Express server.
- **MongoDB Atlas + Mongoose** for the database.
- **NextAuth.js** (Credentials provider, JWT sessions) for authentication.
- **Groq** (`llama-3.3-70b-versatile`) as the LLM provider for itinerary
  generation, budget estimation, hotel suggestions, and the packing list feature.
- **Tailwind CSS** for styling.

**Why combine the backend into Next.js instead of a separate Express server?**
For an app of this size, a separate Express backend adds deployment complexity
(two services, two sets of environment variables, CORS configuration) without
giving any real benefit — Next.js API routes give the same Node.js backend
capabilities (database access, auth, calling external APIs) with one codebase
and one deployment. I considered this a more pragmatic engineering decision
given the project's scope, while still fully satisfying "Node.js backend with
graceful error handling and enforced authorization."

## Architecture

```
app/
  page.js                       Landing page
  login/, signup/                Auth pages
  dashboard/page.js             Trip list + create new trip
  trip/[id]/page.js             Single trip: itinerary, budget, hotels, packing list
  api/
    auth/[...nextauth]/         NextAuth login handler
    auth/signup/                User registration
    trips/                      GET (list)/POST (create + AI generate)
    trips/[id]/                 GET/PATCH (edit)/DELETE — scoped to owner
    trips/[id]/regenerate-day/  Regenerate one day via AI
    trips/[id]/hotels/          AI hotel suggestions
    trips/[id]/packing-list/    AI packing list (custom feature)
lib/
  mongodb.js                    Cached DB connection (serverless-safe)
  authOptions.js                NextAuth configuration
  groq.js                       All AI prompt logic lives here
models/
  User.js, Trip.js              Mongoose schemas
components/
  Navbar.js, TripForm.js, Providers.js
middleware.js                   Route protection for /dashboard and /trip
```

## Authentication & Authorization

- Passwords are hashed with **bcrypt** before storage — plaintext passwords are
  never saved.
- **NextAuth** issues a JWT session containing the user's MongoDB `_id`.
- `middleware.js` blocks unauthenticated access to `/dashboard` and `/trip/*`
  at the routing layer.
- **Data isolation** is enforced at the database query level, not just the UI:
  every `Trip` document stores a `userId`, and every single API route
  (`GET`, `PATCH`, `DELETE`) filters with `{ _id: tripId, userId: session.user.id }`.
  This means it is structurally impossible to fetch, edit, or delete another
  user's trip — even by guessing a valid trip ID — because the query itself
  excludes it. A request for a non-owned trip returns the same `404` as a
  non-existent trip, so the API doesn't leak which IDs exist.

## AI Agent Design

All AI calls live in `lib/groq.js` and follow the same pattern:

1. A **system prompt** instructs the model to return only valid JSON.
2. A **user prompt** describes the exact JSON schema expected.
3. The response is cleaned (strips accidental ` ```json ` fences) and parsed.
4. If parsing fails, the user gets a clear "please try again" error instead of
   a crash — LLM output isn't always perfectly well-formed, so this is treated
   as an expected failure mode, not an exception.

Four agent calls:
- `generateItinerary` — full day-by-day plan + budget breakdown in one call
- `regenerateDay` — regenerates a single day, optionally with free-text
  instructions (e.g. "more outdoor activities")
- `suggestHotels` — three hotels spanning budget tiers (bonus feature)
- `generatePackingList` — the custom feature, see below

## Custom Feature: AI Smart Packing List

**What it does:** generates a categorized packing list (Clothing,
Documents & Essentials, Gear & Extras) tailored to the destination, trip
length, and the user's selected interests — e.g. an "Adventure" trip gets
hiking gear, a "Relaxation" trip doesn't.

**Why I built it:** every other feature in the brief (itinerary, budget,
hotels) answers "what will I *do*." None of them answer "what do I *bring*" —
which is one of the most common pre-trip pain points and a natural extension
of data the app already has (destination, days, interests). It reuses the
exact same prompt → JSON → render pattern as the other AI features, so it
adds real user value without adding new architectural complexity.

## Key Design Decisions & Trade-offs

- **JWT sessions over database sessions** — no extra DB round-trip per request,
  works cleanly in serverless deployments. Trade-off: can't instantly revoke a
  session server-side (would need a token blocklist for that).
- **One AI call generates the whole itinerary** rather than one call per day —
  faster and cheaper, and lets the model keep the days varied and coherent
  with each other. Trade-off: regenerating a single day needs a separate,
  smaller call (`regenerateDay`), which is a bit more code than just "redo
  everything," but is the better UX.
- **Mongoose connection caching** (`lib/mongodb.js`) — necessary because
  serverless functions can spin up many concurrent instances; without caching
  on `global`, the app would open a new MongoDB connection on every request
  and exhaust the connection pool quickly.

## Known Limitations

- Hotel suggestions and packing lists are AI-generated text, not pulled from a
  real hotel inventory/booking API — they're estimates, not bookable listings.
- No image uploads or rich media in the itinerary.
- No password reset flow (out of scope for this assessment).
- The AI occasionally needs a retry if it returns malformed JSON — handled
  gracefully with an error message, but there's no automatic retry loop yet.

## Setup Instructions

### Local development

1. Clone the repo and install dependencies:
   ```
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` and fill in:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `GROQ_API_KEY` — from console.groq.com
   - `NEXTAUTH_SECRET` — any long random string (e.g. `openssl rand -base64 32`)
   - `NEXTAUTH_URL` — `http://localhost:3000` for local dev
3. Run the dev server:
   ```
   npm run dev
   ```
4. Visit `http://localhost:3000`

### Deployment

1. Push this repo to GitHub.
2. Import it into [Vercel](https://vercel.com).
3. Add the same four environment variables in Vercel's project settings
   (set `NEXTAUTH_URL` to your deployed URL, e.g. `https://your-app.vercel.app`).
4. Deploy. Vercel builds and hosts both the frontend and the API routes —
   no separate backend deployment needed.
5. In MongoDB Atlas, make sure Network Access allows connections from
   anywhere (`0.0.0.0/0`), since Vercel's serverless functions don't have a
   fixed IP.
