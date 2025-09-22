import { configureChains, createConfig } from 'wagmi'
import { mainnet, sepolia, hardhat } from 'wagmi/chains'
import { publicProvider } from '@wagmi/core/providers/public'
import { jsonRpcProvider } from '@wagmi/core/providers/jsonRpc'

const { chains, publicClient, webSocketPublicClient } = configureChains(
  [mainnet, sepolia, hardhat],
  [
    publicProvider(),
    jsonRpcProvider({
      rpc: (chain) => {
        if (chain.id === hardhat.id) {
          return { http: 'http://127.0.0.1:8545' }
        }
        return null
      },
    }),
  ]
)

export const config = createConfig({
  autoConnect: true,
  connectors: [],
  publicClient,
  webSocketPublicClient,
})

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}

