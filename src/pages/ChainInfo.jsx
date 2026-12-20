import { useEffect, useState } from 'react'
import { publicClient } from '../lib/chain.js'
import { useWallet } from '../lib/wallet.jsx'

export default function ChainInfo() {
  const { account, chainId, isSepolia } = useWallet()
  const [blockNumber, setBlockNumber] = useState(null)

  useEffect(() => {
    let stop = false
    const update = async () => {
      const bn = await publicClient.getBlockNumber()
      if (!stop) setBlockNumber(bn.toString())
    }
    update()
    const timer = setInterval(update, 5000)
    return () => { stop = true; clearInterval(timer) }
  }, [])

  return (
    <section>
      <h1>Chain Info</h1>
      <table>
        <tbody>
          <tr><td>Chain ID</td><td>{chainId ?? '—'}</td></tr>
          <tr><td>Dernier bloc</td><td>{blockNumber ?? '…'}</td></tr>
          <tr><td>Adresse connectée</td><td>{account ?? 'non connectée'}</td></tr>
          <tr><td>Réseau Sepolia ?</td><td>{isSepolia ? 'oui' : 'non'}</td></tr>
        </tbody>
      </table>
    </section>
  )
}
