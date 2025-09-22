# 🎰 Monad Fountain - Quick Start Guide

## What You've Built

A **fun testnet faucet** with:
- 🎰 **Lucky Spin Wheel** - Spin for bonus tokens or NFT badges
- 💧 **Token Faucet** - Claim 1000 MFT tokens (3x per day)
- 📅 **Daily Check-in** - Build streaks for bonus rewards
- 🏆 **NFT Badges** - Collectible achievements

## 🚀 How to Run

### Option 1: Automated Setup
```bash
./setup.sh
```

### Option 2: Manual Setup

1. **Install dependencies**
   ```bash
   npm install
   cd contracts && npm install
   cd ../app && npm install
   ```

2. **Start local blockchain** (Terminal 1)
   ```bash
   cd contracts
   npm run node
   ```

3. **Start frontend** (Terminal 2)
   ```bash
   cd app
   npm run dev
   ```

4. **Open browser**
   ```
   http://localhost:3000
   ```

## 🎮 How to Use

1. **Connect Wallet** - Click "Connect Wallet" in header
2. **Claim Tokens** - Click "Claim Tokens" (triggers lucky spin)
3. **Check In Daily** - Build your streak for bonus rewards
4. **Spin Wheel** - Use the interactive wheel to see probabilities

## 🎯 Key Features

### Lucky Spin Outcomes
- **Try Again** (40%) - No bonus
- **2x Bonus** (30%) - Double tokens
- **5x Bonus** (20%) - 5x tokens
- **10x Bonus** (8%) - 10x tokens
- **NFT Badge** (2%) - Collectible badge

### Daily Check-in Rewards
- **Day 1-2**: 1x multiplier (500 tokens)
- **Day 3-4**: 2x multiplier (1000 tokens)
- **Day 5+**: 5x multiplier (2500 tokens)

## 🔧 Contract Details

- **Token**: Monad Fountain Token (MFT)
- **Base Claim**: 1000 tokens
- **Daily Limit**: 3 claims
- **Cooldown**: 24 hours

## 📱 Frontend Features

- **Responsive Design** - Works on desktop and mobile
- **Smooth Animations** - Framer Motion powered
- **Wallet Integration** - RainbowKit + Wagmi
- **Real-time Updates** - Live transaction status

## 🛠️ Development

### Contracts
```bash
cd contracts
npm run compile    # Compile contracts
npm test          # Run tests
npm run deploy    # Deploy to local
```

### Frontend
```bash
cd app
npm run dev       # Start dev server
npm run build     # Build for production
npm run lint      # Run linter
```

## 🎨 Customization

- **Colors**: Edit `tailwind.config.js`
- **Animations**: Modify Framer Motion components
- **Probabilities**: Update contract constants
- **Rewards**: Change token amounts in contract

## 🐛 Troubleshooting

### Common Issues

1. **"Contract not found"**
   - Make sure contracts are deployed
   - Check contract address in `.env.local`

2. **"Transaction failed"**
   - Ensure you have ETH for gas
   - Check if you've reached daily limits

3. **"Wallet not connected"**
   - Refresh the page
   - Try different wallet

### Getting Help

- Check the main README.md
- Look at contract tests for examples
- Review component code for UI logic

## 🎉 You're Ready!

Your Monad Fountain is now running! 

- **Local Blockchain**: http://localhost:8545
- **Frontend**: http://localhost:3000
- **Contract**: 0x5FbDB2315678afecb367f032d93F642f64180aa3

Have fun spinning and collecting tokens! 🎰✨

