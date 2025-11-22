#!/bin/bash

# Setup script for local development consoles

echo "🚀 Setting up local development consoles..."
echo ""

# Check if Redis is running
echo "1️⃣ Checking Redis..."
if redis-cli ping > /dev/null 2>&1; then
    echo "   ✅ Redis is running"
else
    echo "   ❌ Redis is not running"
    echo "   Start it with: brew services start redis"
fi

echo ""

# Install Redis Commander
echo "2️⃣ Installing Redis Commander..."
if command -v redis-commander > /dev/null 2>&1; then
    echo "   ✅ Redis Commander already installed"
else
    echo "   📦 Installing Redis Commander..."
    npm install -g redis-commander
fi

echo ""

# Check Sanity CLI
echo "3️⃣ Checking Sanity CLI..."
if command -v sanity > /dev/null 2>&1; then
    echo "   ✅ Sanity CLI already installed"
else
    echo "   📦 Installing Sanity CLI..."
    npm install -g @sanity/cli
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📊 Available Commands:"
echo ""
echo "Start your Claimo app:"
echo "  npm run dev"
echo "  → http://localhost:3000"
echo ""
echo "Start Redis Commander:"
echo "  redis-commander --port 8081"
echo "  → http://localhost:8081"
echo ""
echo "Setup Sanity Studio:"
echo "  npx sanity init"
echo "  cd sanity-studio && npm run dev"
echo "  → http://localhost:3333"
echo ""
echo "🌐 Cloud Consoles:"
echo "  Sanity:    https://www.sanity.io/manage"
echo "  Skyflow:   https://www.skyflow.com"
echo "  Anthropic: https://console.anthropic.com"
echo ""
