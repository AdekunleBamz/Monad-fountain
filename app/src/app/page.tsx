'use client'

import { ConnectButton } from '@rainbow-me/rainbowkit'
import { FaucetInterface } from '@/components/FaucetInterface'
import { LuckyWheel } from '@/components/LuckyWheel'
import { DailyCheckIn } from '@/components/DailyCheckIn'
import { Header } from '@/components/Header'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Monad Fountain
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            A fun MON testnet faucet with lucky spin mechanics and daily check-in rewards
          </p>
          <ConnectButton />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Faucet Interface */}
          <div className="lg:col-span-2">
            <FaucetInterface />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <LuckyWheel />
            <DailyCheckIn />
          </div>
        </div>
      </div>
    </main>
  )
}