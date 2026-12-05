# ImmuniTrack Global

Global child health and nutrition intelligence platform for ages 0–5, built with Next.js and MongoDB Atlas and deployed on Vercel.

## Features
- Shared cloud child registry and caregiver details
- Immunization records and a configurable baseline schedule
- Growth measurements with data provenance and plausibility flags
- Nutrition and feeding records, dietary diversity, morbidity and counselling
- Developmental observations
- Follow-ups and referral records
- Facilities, users/roles, reports and audit logging
- Server-side authentication with HTTP-only sessions

## Local development
1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local` and set every variable.
3. Run `npm install`.
4. Run `npm run dev` and open `http://localhost:3000`.
5. Run `npm run build` before deployment.

## Vercel and MongoDB Atlas
Set `MONGODB_URI`, `MONGODB_DB`, `AUTH_SECRET`, `BOOTSTRAP_ADMIN_EMAIL`, and `BOOTSTRAP_ADMIN_PASSWORD` as server-only Vercel Environment Variables. Never commit secrets. Connect this repository to Vercel to enable deployments on pushes to `main`.

## Clinical and privacy status
This is a software foundation, not a clinically certified national health-record system. Review vaccine schedules with qualified local authorities and validate growth interpretation before clinical use. Plausibility flags are data-quality prompts, not diagnoses. Do not use real patient data until consent/privacy controls, retention policies, backups, monitoring, account recovery/MFA, incident response and jurisdiction-specific health-data compliance have been reviewed.