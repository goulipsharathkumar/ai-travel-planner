# AI Travel Planner

**Live Demo:** https://ai-travel-planner-azure-seven.vercel.app
**GitHub:** https://github.com/goulipsharathkumar/ai-travel-planner

## Project Overview

Users sign up, log in, and submit a trip form (destination, number of days, budget level, interests). An LLM agent generates a structured itinerary and cost breakdown. Users can edit the itinerary, get AI hotel suggestions, and generate an AI-powered smart packing list.

## Tech Stack

- Next.js 14 (App Router) — frontend and backend in one codebase
- MongoDB Atlas + Mongoose — database
- NextAuth.js (JWT sessions) — authentication
- Groq llama-3.3-70b-versatile — AI/LLM
- Tailwind CSS — styling

## Architecture

app/api/auth/ — signup and NextAuth login
app/api/trips/ — create and list trips (AI generates itinerary on creation)
app/api/trips/[id]/ — get, edit, delete a single trip
app/api/trips/[id]/regenerate-day/ — regenerate one day via AI
app/api/trips/[id]/hotels/ — AI hotel suggestions
app/api/trips/[id]/packing-list/ — AI packing list (custom feature)
lib/mongodb.js — cached DB connection
lib/groq.js — all AI prompt logic
middleware.js — route protection

## Authentication and Authorization

Passwords hashed with bcrypt. NextAuth issues JWT sessions. middleware.js blocks unauthenticated access to /dashboard and /trip/*. Every database query filters by userId so users can never access each other's data.

## AI Agent Design

All AI calls live in lib/groq.js. System prompt forces JSON-only output. User prompt specifies the exact schema. Response is cleaned and parsed — if parsing fails the user sees a clear error instead of a crash. Four functions: generateItinerary, regenerateDay, suggestHotels, generatePackingList.

## Custom Feature: AI Smart Packing List

Generates a categorized packing list tailored to destination, trip length, and interests. An Adventure trip gets hiking gear; a Relaxation trip gets different items. Every other feature answers "what will I do" — this answers "what do I bring," which is a common pre-trip pain point solved using data the app already has.

## Key Design Decisions

- JWT over database sessions: no DB round-trip per request, works well in serverless
- One AI call for the full itinerary: faster and keeps days coherent with each other
- Mongoose connection caching: prevents connection pool exhaustion in serverless

## Known Limitations

- Hotel and packing suggestions are AI estimates, not live booking data
- No password reset flow
- No automatic retry on malformed AI JSON

## Local Setup

1. npm install
2. Copy .env.local.example to .env.local and fill in MONGODB_URI, GROQ_API_KEY, NEXTAUTH_SECRET, NEXTAUTH_URL
3. npm run dev
4. Visit http://localhost:3000
5. 
