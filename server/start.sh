#!/bin/bash

echo "🎮 Starting Tic-Tac-Toe Game Setup..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

echo "📦 Step 1: Starting Nakama Server..."
docker-compose up -d

echo ""
echo "⏳ Waiting for Nakama to be ready..."
sleep 5

echo ""
echo "🔨 Step 2: Building Game Module..."
chmod +x build-module.sh
./build-module.sh

if [ $? -ne 0 ]; then
    echo "❌ Module build failed!"
    exit 1
fi

echo ""
echo "🔄 Step 3: Restarting Nakama to load module..."
docker-compose restart nakama

echo ""
echo "⏳ Waiting for Nakama to restart..."
sleep 5

echo ""
echo "✅ Server setup complete!"
echo ""
echo "📱 Next steps:"
echo "1. Open a new terminal"
echo "2. Run: cd client && npm install && npm run dev"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "🎯 To view Nakama console: http://localhost:7351"
echo "   Username: admin"
echo "   Password: password"
echo ""
echo "Happy gaming! 🎮"

