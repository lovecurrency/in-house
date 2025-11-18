#!/bin/bash

# HP Gas Cylinder Booking API - Run Script

echo "Starting HP Gas Cylinder Booking API..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Creating..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies if needed
pip install -r requirements.txt

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "Warning: .env file not found. Using .env.example as template."
    cp .env.example .env
    echo "Please edit .env with your database credentials before running."
    exit 1
fi

# Run the application
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
