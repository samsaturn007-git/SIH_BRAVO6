#!/bin/bash

# Alert Simulation System - Quick Start Script
# This script helps you get started with the simulation system

echo "🎉 Alert Simulation System - Quick Start"
echo "========================================"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo "✅ Dependencies installed!"
    echo ""
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚙️  Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created!"
    echo ""
    echo "📝 Note: Edit .env to add your n8n webhook URL (optional)"
    echo ""
fi

echo "🚀 Starting development server..."
echo ""
echo "📍 Once the server starts:"
echo "   1. Open: http://localhost:5173/alerts"
echo "   2. Look for the 'Alert Simulation' panel (purple/blue gradient)"
echo "   3. Click 'Start Simulation'"
echo "   4. Watch alerts appear in real-time!"
echo ""
echo "📚 Documentation:"
echo "   - Quick Start: docs/SIMULATION_QUICK_START.md"
echo "   - Setup Checklist: SIMULATION_CHECKLIST.md"
echo "   - Complete Guide: README_SIMULATION.md"
echo ""
echo "🎯 Press Ctrl+C to stop the server"
echo ""
echo "Starting in 3 seconds..."
sleep 3

npm run dev
