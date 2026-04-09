#!/bin/bash
# Start SheetFlow Frontend

cd "$(dirname "$0")/frontend"

# Start Vite dev server
echo "Starting SheetFlow Frontend on http://localhost:5173"
npm run dev
