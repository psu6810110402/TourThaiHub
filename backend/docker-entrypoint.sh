#!/bin/sh

set -e

echo "⏳ Waiting for database to be ready..."
for i in $(seq 1 30); do
  if nc -z db 3306 2>/dev/null; then
    echo "✅ Database is ready!"
    break
  fi
  echo "Waiting for database... ($i/30)"
  sleep 1
done

cd /app/backend

echo "🔄 Running Prisma migrations..."
npx prisma migrate deploy || echo "ℹ️ Migrations already up to date or deployment skipped"

echo "🚀 Starting backend server..."
if [ "$NODE_ENV" = "development" ]; then
  exec npm run dev
else
  exec node dist/main.js
fi
