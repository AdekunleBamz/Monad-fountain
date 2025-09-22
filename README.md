# Monad Fountain - Fun Testnet Faucet with Lucky Spin

A fun and engaging testnet faucet that distributes real MON test tokens with gamification through lucky spin mechanics and daily check-in rewards.

## 🌟 Features

### 🎰 Lucky Spin Mechanics
- **5 Different Outcomes**: Try Again, 2x Bonus, 5x Bonus, 10x Bonus, NFT Badge
- **Weighted Probabilities**: Balanced odds for fair gameplay
- **Visual Wheel**: Animated spinning wheel with smooth transitions
- **Real-time Results**: Instant feedback on spin outcomes

### 💧 Token Faucet
- **Base Amount**: 0.1 MON test tokens per claim
- **Daily Limit**: 3 claims per day per address
- **Cooldown**: 24-hour reset period
- **Bonus Tokens**: Up to 10x multiplier through lucky spins (up to 1.0 MON total)

### 📅 Daily Check-in System
- **Streak Rewards**: Increasing multipliers for consecutive days
- **Bonus Tokens**: 0.05 MON base tokens × streak multiplier (up to 5x = 0.25 MON)
- **Streak Tracking**: Visual progress indicators
- **Reset Logic**: Streak resets if you miss a day

### 🏆 NFT Badges
- **Collectible Badges**: Earned through lucky spins
- **Different Types**: First Spin, Lucky Ten, Spin Master, Legendary Spinner
- **Metadata**: Dynamic badge information based on achievements

## 🏗️ Architecture

### Smart Contracts
- **MonadFountain.sol**: Main faucet contract that distributes MON test tokens with spin logic
- **FountainBadges.sol**: ERC721 NFT contract for collectible badges
- **MON Token**: Real MON test token contract (external dependency)
- **OpenZeppelin**: Security-focused contract library

### Frontend
- **Next.js 14**: React framework with App Router
- **Wagmi**: React hooks for Ethereum
- **RainbowKit**: Wallet connection UI
- **Framer Motion**: Smooth animations
- **Tailwind CSS**: Utility-first styling

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd monad-fountain
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp app/env.example app/.env.local
   # Edit .env.local with your configuration
   ```

4. **Get MON test tokens**
   - Visit [faucet.monad.xyz](https://faucet.monad.xyz/) to get MON test tokens
   - Enter your wallet address and claim test tokens (limit: once every 6 hours)
   - You'll need MON tokens to deposit into the faucet contract

5. **Set MON token address**
   ```bash
   cd contracts
   # Create .env file with MON token address
   echo "MON_TOKEN_ADDRESS=0x[YOUR_MON_TOKEN_ADDRESS]" > .env
   echo "PRIVATE_KEY=your_private_key_here" >> .env
   echo "RPC_URL=https://testnet-rpc.monad.xyz" >> .env
   ```

6. **Deploy contracts**
   ```bash
   npm run deploy
   ```

7. **Deposit MON tokens into faucet**
   ```bash
   # Option 1: Using the deposit script (recommended)
   CONTRACT_ADDRESS=0x[YOUR_DEPLOYED_CONTRACT_ADDRESS] DEPOSIT_AMOUNT=100 npm run deposit
   
   # Option 2: Direct transfer
   # Send MON tokens directly to your contract address
   ```

8. **Start the frontend**
   ```bash
   cd ../app
   npm run dev
   ```

## 🎮 How to Play

### 1. Connect Wallet
- Click "Connect Wallet" in the header
- Choose your preferred wallet (MetaMask, WalletConnect, etc.)

### 2. Claim Tokens
- Click "Claim Tokens" to get 1000 MFT tokens
- Each claim triggers a lucky spin automatically
- Check the result to see your bonus!

### 3. Daily Check-in
- Click "Check In Today!" to start your streak
- Return daily to maintain and increase your streak
- Higher streaks = bigger token rewards

### 4. Spin the Wheel
- Use the interactive wheel to see spin probabilities
- Each claim automatically spins for you
- Collect NFT badges for special achievements

## 🔧 Configuration

### Contract Parameters
```solidity
uint256 public constant BASE_FAUCET_AMOUNT = 100 * 10**18; // 0.1 MON tokens
uint256 public constant DAILY_CHECKIN_BONUS = 50 * 10**18; // 0.05 MON tokens
uint256 public constant MAX_CLAIMS_PER_DAY = 3;
uint256 public constant CHECKIN_COOLDOWN = 24 hours;
```

### Spin Probabilities
- Try Again: 40%
- 2x Bonus: 30%
- 5x Bonus: 20%
- 10x Bonus: 8%
- NFT Badge: 2%

## 💰 MON Token Deposits

### Where to Deposit MON Tokens

To fund the faucet, you need to deposit MON test tokens into the contract. Here are your options:

#### Option 1: Direct Transfer (Recommended)
1. Get MON test tokens from [faucet.monad.xyz](https://faucet.monad.xyz/)
2. Send MON tokens directly to your deployed contract address
3. The contract will automatically use these tokens for distribution

#### Option 2: Using refillFaucet Function
1. Call the `refillFaucet(amount)` function as the contract owner
2. This requires pre-approving the contract to spend your MON tokens
3. Use `refillFaucet` with the amount you want to deposit

### Recommended Deposit Amounts
- **Small Test**: 10-50 MON tokens (for testing)
- **Medium Scale**: 100-500 MON tokens (for moderate usage)
- **Large Scale**: 1000+ MON tokens (for high traffic)

### Monitoring Faucet Balance
Use the `getFaucetBalance()` function to check how many MON tokens remain in the contract.

## 🧪 Testing

Run the test suite:
```bash
cd contracts
npm test
```

Test coverage includes:
- ✅ Contract deployment
- ✅ Token claiming mechanics
- ✅ Daily claim limits
- ✅ Check-in system
- ✅ Streak tracking
- ✅ Lucky spin outcomes
- ✅ Owner functions

## 📦 Deployment

### Local Development
```bash
cd contracts
npm run node        # Start local blockchain
npm run deploy      # Deploy contracts
```

### Testnet Deployment
```bash
cd contracts
npm run deploy:sepolia  # Deploy to Sepolia testnet
```

## 🎨 Customization

### Adding New Spin Outcomes
1. Update `SpinOutcome` enum in contract
2. Add probability constant
3. Update `_performLuckySpin` function
4. Add UI elements in `LuckyWheel` component

### Modifying Rewards
1. Update constants in contract
2. Redeploy contracts
3. Update frontend display values

### Styling Changes
- Modify `tailwind.config.js` for theme customization
- Update component styles in `/src/components/`
- Customize animations in Framer Motion components

## 🔒 Security Features

- **ReentrancyGuard**: Prevents reentrancy attacks
- **Ownable**: Owner-only functions for faucet refilling
- **Input Validation**: Proper parameter checking
- **Access Control**: Function-level permissions

## 📊 Gas Optimization

- **Optimized Compilation**: 200 runs optimization
- **Efficient Storage**: Packed structs and mappings
- **Batch Operations**: Combined multiple operations
- **Event Logging**: Gas-efficient event emissions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Join community discussions
- **Documentation**: Check the docs folder

## 🎯 Roadmap

- [ ] Multi-chain support
- [ ] Advanced badge system
- [ ] Leaderboards
- [ ] Social features
- [ ] Mobile app
- [ ] Analytics dashboard

---

Built with ❤️ for the Web3 community