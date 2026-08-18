#!/bin/sh
set -e

echo "[AetherScribe] Synchronizing Prisma Database Schema..."
npx prisma db push --skip-generate

echo "[AetherScribe] Starting Backend Production Server..."
exec node dist/server.js
