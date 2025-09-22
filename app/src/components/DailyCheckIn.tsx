'use client'

import { useState, useEffect } from 'react'
import { useAccount, useContractWrite, useWaitForTransaction, useContractRead } from 'wagmi'
import { motion } from 'framer-motion'
import { Calendar, Flame, Trophy, Clock } from 'lucide-react'
import { MONAD_FOUNTAIN_ABI, CONTRACT_ADDRESS } from '@/lib/abi'

export function DailyCheckIn() {
  const { address, isConnected } = useAccount()
  const [canCheckIn, setCanCheckIn] = useState(false)
  const [timeUntilNext, setTimeUntilNext] = useState('')

  const { write, data: hash, error, isLoading: isPending } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: MONAD_FOUNTAIN_ABI,
    functionName: 'dailyCheckIn',
  })
  
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransaction({
    hash: hash as `0x${string}` | undefined,
  })

  // Read user check-in data from contract
  const { data: checkInData, refetch: refetchCheckInData } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: MONAD_FOUNTAIN_ABI,
    functionName: 'getUserCheckInData',
    args: address ? [address] : undefined,
    enabled: !!address,
    watch: true,
  })

  // Refetch data when transaction is confirmed
  useEffect(() => {
    if (isConfirmed) {
      refetchCheckInData()
    }
  }, [isConfirmed, refetchCheckInData])

  // Calculate time until next check-in and check eligibility
  useEffect(() => {
    if (checkInData) {
      const lastCheckIn = Number(checkInData.lastCheckIn) * 1000 // Convert to milliseconds
      const now = Date.now()
      const timeElapsed = now - lastCheckIn
      const CHECKIN_COOLDOWN = 24 * 60 * 60 * 1000 // 24 hours in milliseconds

      if (timeElapsed >= CHECKIN_COOLDOWN || lastCheckIn === 0) {
        setCanCheckIn(true)
        setTimeUntilNext('')
      } else {
        setCanCheckIn(false)
        const interval = setInterval(() => {
          const currentTime = Date.now()
          const nextCheckIn = lastCheckIn + CHECKIN_COOLDOWN
          const timeLeft = nextCheckIn - currentTime

          if (timeLeft <= 0) {
            setCanCheckIn(true)
            setTimeUntilNext('')
          } else {
            const hours = Math.floor(timeLeft / (1000 * 60 * 60))
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))
            setTimeUntilNext(`${hours}h ${minutes}m`)
          }
        }, 1000)

        return () => clearInterval(interval)
      }
    }
  }, [checkInData])

  const handleCheckIn = async () => {
    if (!isConnected || !canCheckIn) return
    
    try {
      write()
    } catch (err) {
      console.error('Check-in failed:', err)
    }
  }

  // Safe data access with defaults
  const streak = checkInData ? Number(checkInData.streak) : 0
  const totalCheckIns = checkInData ? Number(checkInData.totalCheckIns) : 0

  const getStreakMultiplier = (streak: number) => {
    return Math.min(streak, 5) // Max 5x multiplier
  }

  const getStreakReward = (streak: number) => {
    return 0.1 * getStreakMultiplier(streak) // 0.1 MON base * multiplier
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Calendar className="w-8 h-8 text-green-500" />
        <h2 className="text-2xl font-bold text-gray-800">Daily Check-in</h2>
      </div>

      {!isConnected ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">Connect your wallet to check in daily</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Streak Display */}
          <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="font-semibold text-gray-800">Current Streak</span>
              </div>
              <div className="text-2xl font-bold text-orange-600">{streak}</div>
            </div>
            <div className="text-sm text-gray-600">
              {getStreakMultiplier(streak)}x multiplier • {getStreakReward(streak)} MON tokens
            </div>
          </div>

          {/* Check-in Button */}
          <motion.button
            whileHover={{ scale: canCheckIn ? 1.02 : 1 }}
            whileTap={{ scale: canCheckIn ? 0.98 : 1 }}
            onClick={handleCheckIn}
            disabled={!canCheckIn || isPending || isConfirming}
            className={`w-full py-3 px-6 rounded-lg font-semibold flex items-center justify-center space-x-2 ${
              canCheckIn 
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-lg' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isPending || isConfirming ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Checking in...</span>
              </>
            ) : canCheckIn ? (
              <>
                <Trophy className="w-5 h-5" />
                <span>Check In Today!</span>
              </>
            ) : (
              <>
                <Clock className="w-5 h-5" />
                <span>Next check-in in {timeUntilNext}</span>
              </>
            )}
          </motion.button>

          {/* Success Message */}
          {isConfirmed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-50 border border-green-200 rounded-lg p-4"
            >
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-green-500" />
                <span className="text-green-800 font-medium">
                  Check-in successful! You earned {getStreakReward(streak + 1)} MON tokens.
                </span>
              </div>
            </motion.div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">
                ❌ Check-in failed: {error.message}
              </p>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{totalCheckIns}</div>
              <div className="text-sm text-gray-600">Total Check-ins</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{getStreakMultiplier(streak)}x</div>
              <div className="text-sm text-gray-600">Current Multiplier</div>
            </div>
          </div>

          {/* Streak Benefits */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">Streak Benefits</h4>
            <div className="space-y-1 text-sm text-blue-700">
              <div>• Day 1-2: 1x multiplier (0.1 MON)</div>
              <div>• Day 3-4: 2x multiplier (0.2 MON)</div>
              <div>• Day 5+: 5x multiplier (0.5 MON)</div>
              <div>• Miss a day? Streak resets to 1</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

