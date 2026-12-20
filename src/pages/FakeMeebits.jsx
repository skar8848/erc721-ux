import { useEffect, useState } from 'react'
import { read, tokensOfOwner } from '../lib/chain.js'
import { useWallet } from '../lib/wallet.jsx'
import { useTransaction } from '../lib/tx.jsx'
import { CONTRACTS } from '../lib/constants.js'
import signatures from '../signatures.json'

export default function FakeMeebits() {
  const { account, provider } = useWallet()
  const [unclaimed, setUnclaimed] = useState([])
  const [selected, setSelected] = useState(null)
  const [myTokens, setMyTokens] = useState([])
  const tx = useTransaction()

  useEffect(() => {
    // token ids non encore réclamés : on balaie 0..maxTokenId
    read('fakeMeebitsClaimer', 'maxTokenId').then(async (max) => {
      const free = []
      for (let i = 0n; i <= max; i++) {
        const claimed = await read('fakeMeebitsClaimer', 'tokensThatWereClaimed', [i])
        if (!claimed) free.push(i.toString())
      }
      setUnclaimed(free)
      if (free[0]) setSelected(free[0])
    })
  }, [tx.txHash])

  useEffect(() => {
    if (account) tokensOfOwner('fakeMeebits', account).then(setMyTokens).catch(() => {})
  }, [account, tx.txHash])

  const signature = signatures.find((s) => s.tokenNumber.toString() === selected)?.signature

  async function claim() {
    if (selected == null || !signature) return
    const { encodeFunctionData } = await import('viem')
    const data = encodeFunctionData({
      abi: CONTRACTS.fakeMeebitsClaimer.abi.filter((a) => a.name === 'claimAToken'),
      functionName: 'claimAToken',
      args: [BigInt(selected), signature],
    })
    await tx.send(provider, CONTRACTS.fakeMeebitsClaimer.address, data)
  }

  return (
    <section>
      <h1>FakeMeebits</h1>
      <p>Token ids non réclamés : {unclaimed.length ? unclaimed.join(', ') : 'aucun'}</p>
      <p>
        Token à réclamer :
        <select value={selected ?? ''} onChange={(e) => setSelected(e.target.value)}>
          {unclaimed.map((id) => <option key={id} value={id}>#{id}</option>)}
        </select>
      </p>
      <button onClick={claim} disabled={tx.pending || !account || !signature}>
        {tx.pending ? 'Transaction en cours…' : `Claim le token #${selected ?? ''}`}
      </button>
      {tx.pending && <p className="pending">⏳ En attente…</p>}
      {tx.error && <p className="error">❌ {tx.error}</p>}
      {tx.txHash && <p className="success">✅ Réclamé ! <a href={tx.explorerUrl} target="_blank" rel="noreferrer">Etherscan</a></p>}
      {myTokens.length > 0 && <p>Mes FakeMeebits : {myTokens.map((t) => `#${t.toString()}`).join(', ')}</p>}
    </section>
  )
}
