#!/bin/bash
# Start SheetFlow Backend

cd "$(dirname "$0")/backend"

# Activate virtual environment
source venv/bin/activate

# Start FastAPI server
echo "Starting SheetFlow Backend on http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
python run.py
