#!/bin/bash

echo "🔨 Building Nakama Tic-Tac-Toe module..."

# Navigate to modules directory
cd modules

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Create build directory if it doesn't exist
mkdir -p ../build

# Build the module
echo "🏗️  Compiling TypeScript..."
npx tsc main.ts --outDir ../build --target ES2020 --module CommonJS --lib ES2020 --skipLibCheck
# Rename main.js to index.js
mv ../build/main.js ../build/index.js

if [ $? -eq 0 ]; then
    echo "✅ Build successful! Module created at build/index.js"
else
    echo "❌ Build failed!"
    exit 1
fi

