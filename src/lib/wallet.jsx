import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { createPublicClient, http } from 'viem'
import { mainnet } from 'viem/chains'
import { SEPOLIA_CHAIN_ID, SEPOLIA_CHAIN_ID_HEX } from './constants'

const WalletContext = createContext(null)

// Client ENS (mainnet) pour la résolution inverse
const ensClient = createPublicClient({
  chain: mainnet,
  transport: http(),
})

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [ensName, setEnsName] = useState(null)
  const [provider, setProvider] = useState(null)

  // ---------------------------------------------------------------
  // Connexion par wallet de navigateur (window.ethereum) — from scratch,
  // sans wagmi ni RainbowKit : eth_requestAccounts + events.
  // ---------------------------------------------------------------
  const connectInjected = useCallback(async () => {
    if (!window.ethereum) throw new Error('Aucun wallet détecté dans le navigateur')
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
    const chain = await window.ethereum.request({ method: 'eth_chainId' })
    setProvider(window.ethereum)
    setAccount(accounts[0])
    setChainId(parseInt(chain, 16))
    listenWalletEvents(window.ethereum)
  }, [])

  // ---------------------------------------------------------------
  // Connexion WalletConnect v2 — provider officiel directement,
  // sans modal tierce : QR affiché par le SDK.
  // ---------------------------------------------------------------
  const connectWalletConnect = useCallback(async () => {
    const { EthereumProvider } = await import('@walletconnect/ethereum-provider')
    const wcProvider = await EthereumProvider.init({
      projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || '',
      chains: [SEPOLIA_CHAIN_ID],
      showQrModal: true,
      metadata: {
        name: 'TD ERC721 UX 101',
        description: 'dApp du TD ERC721 UX 101 (Sepolia)',
        url: window.location.origin,
        icons: [],
      },
    })
    await wcProvider.enable()
    setProvider(wcProvider)
    setAccount(wcProvider.accounts[0])
    setChainId(wcProvider.chainId)
    listenWalletEvents(wcProvider)
  }, [])

  // Abonnement aux changements de compte / de chaîne
  function listenWalletEvents(p) {
    if (!p) return
    if (p.removeListener) {
      p.removeListener('accountsChanged', handleAccountsChanged)
      p.removeListener('chainChanged', handleChainChanged)
    }
    if (p.on) {
      p.on('accountsChanged', handleAccountsChanged)
      p.on('chainChanged', handleChainChanged)
    }
  }
  function handleAccountsChanged(accounts) {
    setAccount(accounts[0] ?? null)
  }
  function handleChainChanged(chain) {
    setChainId(typeof chain === 'string' ? parseInt(chain, 16) : chain)
  }

  // ---------------------------------------------------------------
  // "Switch to Sepolia" : wallet_switchEthereumChain, avec repli sur
  // wallet_addEthereumChain si le réseau n'est pas configuré.
  // ---------------------------------------------------------------
  const switchToSepolia = useCallback(async () => {
    if (!provider) throw new Error('Connecte un wallet d\'abord')
    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      })
    } catch (err) {
      if (err.code === 4902 || /Unrecognized chain/i.test(err.message ?? '')) {
        await provider.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: SEPOLIA_CHAIN_ID_HEX,
              chainName: 'Sepolia',
              nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
              rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
              blockExplorerUrls: ['https://sepolia.etherscan.io'],
            },
          ],
        })
      } else {
        throw err
      }
    }
    const chain = await provider.request({ method: 'eth_chainId' })
    setChainId(parseInt(chain, 16))
  }, [provider])

  // Résolution inverse ENS : affiche le nom principal si présent
  useEffect(() => {
    if (!account) { setEnsName(null); return }
    ensClient.getEnsName({ address: account }).then((name) => {
      setEnsName(name && name.endsWith('.eth') ? name : null)
    }).catch(() => setEnsName(null))
  }, [account])

  const isSepolia = chainId === SEPOLIA_CHAIN_ID

  return (
    <WalletContext.Provider
      value={{ account, chainId, ensName, provider, isSepolia, connectInjected, connectWalletConnect, switchToSepolia }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error('useWallet doit être utilisé dans WalletProvider')
  return ctx
}
