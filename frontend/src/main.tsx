import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

import { WagmiProvider, createConfig, http } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import { defineChain } from 'viem'

const plasma = defineChain({
  id: 16507, // Placeholder or actual Plasma chain ID
  name: 'Plasma',
  nativeCurrency: { name: 'PLASMA', symbol: 'PLASMA', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.plasma.network'] }, // Placeholder RPC
  },
  blockExplorers: {
    default: { name: 'PlasmaScan', url: 'https://scan.plasma.network' },
  },
})

const config = createConfig({
  chains: [plasma],
  transports: {
    [plasma.id]: http(),
  },
})

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>,
)
