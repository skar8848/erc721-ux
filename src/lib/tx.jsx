import { useState } from 'react'
import { ETHERSCAN_BASE } from './constants'

/**
 * Hook de cycle de vie d'une transaction : en attente -> succès (avec
 * lien Etherscan) ou erreur (revert avec message lisible si possible).
 */
export function useTransaction() {
  const [pending, setPending] = useState(false)
  const [txHash, setTxHash] = useState(null)
  const [error, setError] = useState(null)

  async function send(provider, to, data, value = '0x0') {
    setError(null)
    setTxHash(null)
    setPending(true)
    try {
      const hash = await provider.request({
        method: 'eth_sendTransaction',
        params: [{ from: (await provider.request({ method: 'eth_accounts' }))[0], to, data, value }],
      })
      setTxHash(hash)
      // attendre l'inclusion
      await new Promise((resolve, reject) => {
        const check = async () => {
          try {
            const receipt = await provider.request({ method: 'eth_getTransactionReceipt', params: [hash] })
            if (receipt) {
              if (receipt.status === '0x1') resolve(receipt)
              else reject(new Error('La transaction a été rejetée par le contrat (revert)'))
            } else setTimeout(check, 2000)
          } catch (e) { reject(e) }
        }
        setTimeout(check, 2000)
      })
      return hash
    } catch (e) {
      const msg = e?.message ?? String(e)
      setError(msg.includes('user rejected') ? 'Transaction refusée dans le wallet' : msg)
      throw e
    } finally {
      setPending(false)
    }
  }

  return { pending, txHash, error, send, explorerUrl: txHash ? `${ETHERSCAN_BASE}/tx/${txHash}` : null }
}
