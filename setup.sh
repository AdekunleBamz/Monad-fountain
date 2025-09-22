#!/bin/bash

# Monad Fountain Setup Script
echo "🚀 Setting up Monad Fountain..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install contracts dependencies
echo "📦 Installing contracts dependencies..."
cd contracts
npm install

# Compile contracts
echo "🔨 Compiling smart contracts..."
npm run compile

# Run tests
echo "🧪 Running tests..."
npm test

# Deploy contracts
echo "🚀 Deploying contracts..."
npm run deploy

echo "✅ Contracts deployed successfully!"

# Install app dependencies
echo "📦 Installing app dependencies..."
cd ../app
npm install

# Create environment file
echo "⚙️ Setting up environment..."
if [ ! -f .env.local ]; then
    cp env.example .env.local
    echo "📝 Created .env.local file. Please update with your configuration."
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the application:"
echo "1. Start local blockchain: cd contracts && npm run node"
echo "2. Start frontend: cd app && npm run dev"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "Contract addresses:"
echo "MonadFountain: 0x5FbDB2315678afecb367f032d93F642f64180aa3"
echo "FountainBadges: 0xa16E02E87b7454126E5E10d957A927A7F5B5d2be"
echo ""
echo "Happy spinning! 🎰"

