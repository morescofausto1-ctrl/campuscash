# CampusCash Case Study

## Project summary

CampusCash is a student-focused finance app designed to help college students track spending, manage recurring expenses, plan for tuition-heavy months, and build savings discipline.

## Problem

Most budgeting apps are built for full-time workers, not students dealing with irregular income, semester spikes, textbook costs, and moving expenses. I wanted to design a finance product around the actual rhythm of college life.

## Solution

I built CampusCash to give students:

- A monthly budget dashboard
- Editable budget categories
- Recurring expense tracking
- Savings goal progress
- A financial health score
- Semester stress testing for expensive months

## Technical highlights

- Started with a zero-dependency Node prototype to validate the product flow quickly
- Added a file-backed local API so dashboard changes persist between refreshes
- Migrated the architecture toward a `Next.js` App Router structure
- Prepared `Supabase` client helpers and a relational schema for multi-user persistence
- Organized the finance logic into reusable typed utilities for easier future scaling

## What makes this resume-worthy

- It solves a specific, believable user problem
- It combines UI, product thinking, and financial logic
- It includes both immediate budgeting and forward-looking planning
- It shows iterative development from prototype to full-stack architecture

## Next milestones

- Connect user authentication with `Supabase`
- Persist dashboard data per user
- Add charts and trend analysis
- Deploy to `Vercel`
- Capture polished screenshots for a portfolio page
