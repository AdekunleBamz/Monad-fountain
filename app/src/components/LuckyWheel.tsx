'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw, Gift, Zap, Star } from 'lucide-react'

const SPIN_OUTCOMES = [
  { id: 0, label: 'Try Again', color: 'bg-gray-400', icon: '😔', probability: 30, amount: '0' },
  { id: 1, label: '0.1 MON', color: 'bg-blue-400', icon: '🎉', probability: 35, amount: '0.1' },
  { id: 2, label: '0.2 MON', color: 'bg-green-400', icon: '💰', probability: 20, amount: '0.2' },
  { id: 3, label: '0.3 MON', color: 'bg-purple-400', icon: '🚀', probability: 10, amount: '0.3' },
  { id: 4, label: '0.5 MON', color: 'bg-yellow-400', icon: '💎', probability: 5, amount: '0.5' },
]

export function LuckyWheel() {
  const [isSpinning, setIsSpinning] = useState(false)
  const [result, setResult] = useState<number | null>(null)
  const [rotation, setRotation] = useState(0)

  const spinWheel = () => {
    if (isSpinning) return
    
    setIsSpinning(true)
    setResult(null)
    
    // Generate random result based on probabilities
    const random = Math.random() * 100
    let cumulative = 0
    let selectedOutcome = 0
    
    for (let i = 0; i < SPIN_OUTCOMES.length; i++) {
      cumulative += SPIN_OUTCOMES[i].probability
      if (random <= cumulative) {
        selectedOutcome = i
        break
      }
    }
    
    // Calculate rotation (multiple full rotations + target position)
    const fullRotations = 5 + Math.random() * 3 // 5-8 full rotations
    const targetAngle = (selectedOutcome * 72) // 72 degrees per segment (360/5)
    const finalRotation = fullRotations * 360 + targetAngle
    
    setRotation(prev => prev + finalRotation)
    
    setTimeout(() => {
      setResult(selectedOutcome)
      setIsSpinning(false)
    }, 3000)
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center space-x-3 mb-6">
        <RotateCcw className="w-8 h-8 text-purple-500" />
        <h2 className="text-2xl font-bold text-gray-800">Lucky Wheel</h2>
      </div>

      <div className="relative w-80 h-80 mx-auto mb-6">
        <style jsx>{`
          .wheel-container {
            --color-1: #9CA3AF;
            --color-2: #60A5FA;
            --color-3: #34D399;
            --color-4: #A78BFA;
            --color-5: #FBBF24;
          }
        `}</style>
        {/* Wheel */}
        <motion.div
          className="wheel-container w-full h-full rounded-full border-8 border-gray-200 relative overflow-hidden"
          animate={{ rotate: rotation }}
          transition={{ duration: 3, ease: "easeOut" }}
        >
          <svg
            className="w-full h-full"
            viewBox="0 0 100 100"
          >
            {SPIN_OUTCOMES.map((outcome, index) => {
              const angle = 360 / SPIN_OUTCOMES.length // 72 degrees for 5 segments
              const startAngle = index * angle
              const endAngle = (index + 1) * angle
              
              // Convert to radians
              const startAngleRad = (startAngle - 90) * Math.PI / 180
              const endAngleRad = (endAngle - 90) * Math.PI / 180
              
              // Calculate points for the arc
              const centerX = 50
              const centerY = 50
              const radius = 42
              
              const x1 = centerX + radius * Math.cos(startAngleRad)
              const y1 = centerY + radius * Math.sin(startAngleRad)
              const x2 = centerX + radius * Math.cos(endAngleRad)
              const y2 = centerY + radius * Math.sin(endAngleRad)
              
              const largeArcFlag = angle > 180 ? 1 : 0
              
              const pathData = [
                `M ${centerX} ${centerY}`,
                `L ${x1} ${y1}`,
                `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                'Z'
              ].join(' ')
              
              return (
                <path
                  key={outcome.id}
                  d={pathData}
                  fill={`var(--color-${index + 1})`}
                  className={`${outcome.color}`}
                />
              )
            })}
          </svg>
          
          {/* Text overlays for each segment */}
          {SPIN_OUTCOMES.map((outcome, index) => {
            const angle = 360 / SPIN_OUTCOMES.length
            const segmentAngle = index * angle + angle / 2
            
            // Position text in the middle of each segment
            const textRadius = 25
            const textAngleRad = (segmentAngle - 90) * Math.PI / 180
            const textX = 50 + textRadius * Math.cos(textAngleRad)
            const textY = 50 + textRadius * Math.sin(textAngleRad)
            
            return (
              <div
                key={`text-${outcome.id}`}
                className="absolute text-center"
                style={{
                  left: `${textX}%`,
                  top: `${textY}%`,
                  transform: 'translate(-50%, -50%)',
                  transformOrigin: 'center center',
                }}
              >
                <div className="text-lg mb-1">{outcome.icon}</div>
                <div className="text-xs font-bold text-white whitespace-nowrap">{outcome.label}</div>
              </div>
            )
          })}
        </motion.div>

        {/* Pointer */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-red-500"></div>
        </div>

        {/* Center circle */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full border-4 border-gray-300 flex items-center justify-center">
          <Star className="w-4 h-4 text-yellow-500" />
        </div>
      </div>

      {/* Spin Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={spinWheel}
        disabled={isSpinning}
        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
      >
        {isSpinning ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span>Spinning...</span>
          </>
        ) : (
          <>
            <Zap className="w-5 h-5" />
            <span>Spin the Wheel!</span>
          </>
        )}
      </motion.button>

      {/* Result Display */}
      {result !== null && !isSpinning && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4"
        >
          <div className="text-center">
            <div className="text-3xl mb-2">{SPIN_OUTCOMES[result].icon}</div>
            <div className="text-lg font-semibold text-gray-800 mb-1">
              {SPIN_OUTCOMES[result].label}
            </div>
            <div className="text-sm text-gray-600">
              {result === 0 ? 'Better luck next time!' : `You won ${SPIN_OUTCOMES[result].amount} MON tokens!`}
            </div>
          </div>
        </motion.div>
      )}

      {/* Probability Info */}
      <div className="mt-6 space-y-2">
        <h4 className="font-semibold text-gray-700">Prize Probabilities:</h4>
        <div className="space-y-1">
          {SPIN_OUTCOMES.map((outcome) => (
            <div key={outcome.id} className="flex justify-between text-sm">
              <span className="flex items-center space-x-2">
                <span>{outcome.icon}</span>
                <span>{outcome.label}</span>
              </span>
              <span className="font-medium">{outcome.probability}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

