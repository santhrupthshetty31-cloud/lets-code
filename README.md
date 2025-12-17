# CrowdSense

CrowdSense is a peer-verified crowd intelligence mobile app for Indian metro cities.

## Project Structure

This is a monorepo containing both the backend and mobile code.

- `crowdsense-backend/`: Node.js/Express backend with Supabase integration.
- `crowdsense-mobile/`: React Native (Expo) mobile application.

## Backend Setup

1. Navigate to `crowdsense-backend/`
2. Install dependencies: `npm install`
3. Create a `.env` file based on the specification (see `src/index.ts` or project docs).
4. Run in development mode: `npm run dev`
5. Run tests: `npm test`

## Mobile Setup

1. Navigate to `crowdsense-mobile/`
2. Install dependencies: `npm install`
3. Run the app: `npx expo start`
4. Run tests: `npm test`

## Database

The database schema is located in `crowdsense-backend/supabase/schema.sql`. Run this in your Supabase SQL editor to set up the tables and functions.

## Authentication

Authentication is currently mocked for development:
- **Send OTP**: Accepts any phone number, logs OTP to backend console.
- **Verify OTP**: Checks against the logged OTP. Creates a user if one doesn't exist.

## Tech Stack

- **Backend**: TypeScript, Express, Supabase (PostgreSQL + PostGIS), Twilio (Mocked)
- **Mobile**: React Native, Expo, Zustand, NativeWind
