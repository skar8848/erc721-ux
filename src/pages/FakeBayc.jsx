import { useEffect, useState } from 'react'
import { read, fetchMetadata, resolveUri, tokensOfOwner } from '../lib/chain.js'
import { useWallet } from '../lib/wallet.jsx'
import { useTransaction } from '../lib/tx.jsx'
import { CONTRACTS } from '../lib/constants.js'

export default function FakeBayc() {
  const { account, provider } = useWallet()
  const [name, setName] = useState(null)
  const [total, setTotal] = useState(null)
  const [myTokens, setMyTokens] = useState([])
  const tx = useTransaction()

  useEffect(() => {
    read('fakeBAYC', 'name').then(setName).catch(() => setName('?'))
    read('fakeBAYC', 'tokenCounter').then((v) => setTotal(v.toString())).catch(() => setTotal('?'))
  }, [tx.txHash])

  useEffect(() => {
    if (account) tokensOfOwner('fakeBAYC', account).then(setMyTokens).catch(() => setMyTokens([]))
  }, [account, tx.txHash])

  async function claim() {
    const { encodeFunctionData } = await import('viem')
    const data = encodeFunctionData({
      abi: CONTRACTS.fakeBAYC.abi.filter((a) => a.name === 'claimAToken'),
      functionName: 'claimAToken',
    })
    await tx.send(provider, CONTRACTS.fakeBAYC.address, data)
  }

  return (
    <section>
      <h1>FakeBAYC</h1>
      <p>Collection : <strong>{name ?? '…'}</strong></p>
      <p>Tokens mintés au total : <strong>{total ?? '…'}</strong></p>
      <button onClick={claim} disabled={tx.pending || !account}>
        {tx.pending ? 'Transaction en cours…' : 'Claim un token'}
      </button>
      <TxStatus tx={tx} />
      {myTokens.length > 0 && (
        <div className="gallery">
          <h2>Mes FakeBAYC</h2>
          {myTokens.map((id) => (
            <p key={id}><a href={`#/fakeBayc/${id}`}>Token #{id.toString()}</a></p>
          ))}
        </div>
      )}
    </section>
  )
}

export function TxStatus({ tx }) {
  if (tx.pending) return <p className="pending">⏳ Transaction en attente…</p>
  if (tx.error) return <p className="error">❌ {tx.error}</p>
  if (tx.txHash) return <p className="success">✅ Token claimé ! <a href={tx.explorerUrl} target="_blank" rel="noreferrer">Voir sur Etherscan</a></p>
  return null
}
