import { useEffect, useState } from 'react'
import { read } from '../lib/chain.js'
import { useWallet } from '../lib/wallet.jsx'
import { useTransaction } from '../lib/tx.jsx'
import { CONTRACTS } from '../lib/constants.js'

export default function FakeNefturians() {
  const { account, provider } = useWallet()
  const [price, setPrice] = useState(null)
  const tx = useTransaction()

  useEffect(() => {
    read('fakeNefturians', 'tokenPrice').then((p) => setPrice(p)).catch(() => setPrice(null))
  }, [tx.txHash])

  async function buy() {
    const { encodeFunctionData } = await import('viem')
    const data = encodeFunctionData({
      abi: CONTRACTS.fakeNefturians.abi.filter((a) => a.name === 'buyAToken'),
      functionName: 'buyAToken',
    })
    // prix en wei, récupéré on-chain juste avant l'envoi
    const p = await read('fakeNefturians', 'tokenPrice')
    await tx.send(provider, CONTRACTS.fakeNefturians.address, data, '0x' + p.toString(16))
  }

  return (
    <section>
      <h1>FakeNefturians</h1>
      <p>Prix actuel : <strong>{price ? `${Number(price) / 1e18} ETH` : '…'}</strong></p>
      <button onClick={buy} disabled={tx.pending || !account}>
        {tx.pending ? 'Transaction en cours…' : 'Acheter un token'}
      </button>
      {tx.pending && <p className="pending">⏳ En attente…</p>}
      {tx.error && <p className="error">❌ {tx.error}</p>}
      {tx.txHash && <p className="success">✅ Acheté ! <a href={tx.explorerUrl} target="_blank" rel="noreferrer">Etherscan</a></p>}
      {account && <p><a href={`#/fakeNefturians/${account}`}>Voir mes tokens</a></p>}
    </section>
  )
}
