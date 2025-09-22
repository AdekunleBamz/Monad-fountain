# Deployment Instructions

## Prerequisites

1. **Get MON Test Tokens**: Visit [faucet.monad.xyz](https://faucet.monad.xyz/) to get MON test tokens
2. **Install Dependencies**: `npm install` in both root and contracts directories
3. **Set up Environment**: Create `.env` file in contracts directory

## Step 1: Set Up Environment

Create `contracts/.env` file with the following content:

```bash
# MON Token Contract Address on Monad Testnet
# You need to find the official MON token contract address
MON_TOKEN_ADDRESS=0x[OFFICIAL_MON_TOKEN_ADDRESS]

# Your private key (NEVER commit this to git)
PRIVATE_KEY=your_private_key_here

# RPC URL for Monad Testnet
RPC_URL=https://testnet-rpc.monad.xyz
```

## Step 2: Find MON Token Address

The official MON token contract address on Monad testnet. Check:
- [Monad documentation](https://docs.monad.xyz/)
- [Monad Discord/Telegram](https://t.me/monad_xyz)
- [Monad block explorer](https://testnet-explorer.monad.xyz/)

## Step 3: Deploy Contract

```bash
cd contracts
npm run compile
npm run deploy
```

## Step 4: Get Contract Address

After deployment, you'll get output like:
```
MonadFountain deployed to: 0x[YOUR_CONTRACT_ADDRESS]
```

## Step 5: Deposit MON Tokens

### Option A: Direct Transfer (Recommended for testing)
1. Copy your contract address from deployment output
2. Send MON tokens directly to this address using your wallet
3. Start with a small amount (10-50 MON) for testing

### Option B: Using Deposit Script
```bash
CONTRACT_ADDRESS=0x[YOUR_CONTRACT_ADDRESS] DEPOSIT_AMOUNT=50 npm run deposit
```

## Step 6: Update Frontend

Update `app/.env.local` with your contract address:
```
NEXT_PUBLIC_CONTRACT_ADDRESS=0x[YOUR_CONTRACT_ADDRESS]
```

## Step 7: Test the Faucet

1. Start the frontend: `cd app && npm run dev`
2. Connect your wallet to Monad testnet
3. Try claiming tokens to test the functionality

## Security Notes

- **NEVER** commit private keys or sensitive data to git
- Use environment variables for all sensitive information
- Test with small amounts first
- Keep your private keys secure and never share them

## Troubleshooting

- **Compilation errors**: Check Solidity version compatibility
- **Deployment fails**: Ensure you have enough MON for gas fees
- **Transfer fails**: Verify MON token address is correct
- **Frontend errors**: Check contract address in environment variables
