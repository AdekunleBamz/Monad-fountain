'use client'

import { useState, useEffect } from 'react'
import { useAccount, useContractWrite, useWaitForTransaction, useContractRead } from 'wagmi'
import { motion } from 'framer-motion'
import { Coins, Zap, Gift } from 'lucide-react'
import { MONAD_FOUNTAIN_ABI, CONTRACT_ADDRESS } from '@/lib/abi'

export function FaucetInterface() {
  const { address, isConnected } = useAccount()
  const [isClaiming, setIsClaiming] = useState(false)
  const [lastResult, setLastResult] = useState<string | null>(null)

  const { write, data: hash, error, isLoading: isPending } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: MONAD_FOUNTAIN_ABI,
    functionName: 'claimTokens',
  })
  
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransaction({
    hash: hash as `0x${string}` | undefined,
  })

  // Read user claim status
  const { data: claimStatus, refetch: refetchClaimStatus } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: MONAD_FOUNTAIN_ABI,
    functionName: 'getUserClaimStatus',
    args: address ? [address] : undefined,
    enabled: !!address,
    watch: true,
  })

  // Read user MON token balance
  const { data: balance, refetch: refetchBalance } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: MONAD_FOUNTAIN_ABI,
    functionName: 'getUserBalance',
    args: address ? [address] : undefined,
    enabled: !!address,
    watch: true,
  })

  // Refetch data when transaction is confirmed
  useEffect(() => {
    if (isConfirmed) {
      refetchClaimStatus()
      refetchBalance()
    }
  }, [isConfirmed, refetchClaimStatus, refetchBalance])

  const handleClaim = async () => {
    if (!isConnected) return
    
    setIsClaiming(true)
    try {
      write()
    } catch (err) {
      console.error('Claim failed:', err)
    } finally {
      setIsClaiming(false)
    }
  }

  // Format balance for display
  const formatBalance = (balance: bigint | undefined) => {
    if (!balance) return '0'
    return (Number(balance) / 1e18).toLocaleString()
  }

  // Get claims remaining
  const claimsRemaining = claimStatus ? Number(claimStatus[2]) : 3
  const claimsToday = claimStatus ? Number(claimStatus[1]) : 0

  const getSpinResult = () => {
    const results = [
      "🎉 Lucky! You got 2x tokens!",
      "🚀 Amazing! You got 5x tokens!",
      "💎 Incredible! You got 10x tokens!",
      "🏆 You won an NFT badge!",
      "😔 Try again next time!"
    ]
    return results[Math.floor(Math.random() * results.length)]
  }

  const handleSpinComplete = () => {
    setLastResult(getSpinResult())
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Coins className="w-8 h-8 text-blue-500" />
        <h2 className="text-2xl font-bold text-gray-800">Token Faucet</h2>
      </div>

      {!isConnected ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">Connect your wallet to start claiming tokens</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Claim MON Test Tokens</h3>
            <p className="text-gray-600 mb-2">
              Spin the wheel to win real MON test tokens (0.1-1.0 MON). You can claim up to 3 times per day!
            </p>
            <div className="text-sm text-gray-500 mb-4">
              Balance: {formatBalance(balance)} MON • Claims remaining: {claimsRemaining}/3
            </div>
            
            <motion.button
              whileHover={{ scale: claimsRemaining > 0 ? 1.02 : 1 }}
              whileTap={{ scale: claimsRemaining > 0 ? 0.98 : 1 }}
              onClick={handleClaim}
              disabled={isPending || isConfirming || isClaiming || claimsRemaining === 0}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 px-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {(isPending || isConfirming || isClaiming) ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Claiming...</span>
                </>
              ) : claimsRemaining === 0 ? (
                <>
                  <span>Daily Claims Exhausted</span>
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  <span>Spin for MON</span>
                </>
              )}
            </motion.button>
          </div>

          {lastResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-50 border border-green-200 rounded-lg p-4"
            >
              <div className="flex items-center space-x-2">
                <Gift className="w-5 h-5 text-green-500" />
                <span className="text-green-800 font-medium">{lastResult}</span>
              </div>
            </motion.div>
          )}

          {isConfirmed && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800">
                ✅ Transaction confirmed! Check your wallet for tokens.
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">
                ❌ Transaction failed: {error.message}
              </p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600">{formatBalance(balance)} MON</div>
              <div className="text-sm text-gray-600">Your Balance</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">{claimsRemaining}</div>
              <div className="text-sm text-gray-600">Claims Left</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">{claimsToday}</div>
              <div className="text-sm text-gray-600">Claims Today</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

