import { useWallet } from '../lib/wallet.jsx'

export default function Home() {
  const { account, ensName } = useWallet()
  return (
    <section>
      <h1>TD ERC721 UX 101</h1>
      <p>
        dApp frontend du workshop ERC721 UX 101 : lecture et écriture de contrats ERC721
        déployés sur Sepolia, connexion wallet from scratch (window.ethereum + WalletConnect v2),
        signature-mint, et interface de cycle de vie des transactions.
      </p>
      <p>
        Adresse connectée : <strong>{ensName ?? account ?? 'non connectée'}</strong>
      </p>
      <ul>
        <li><a href="#/chain-info">Chain Info</a></li>
        <li><a href="#/fakeBayc">FakeBAYC — claim gratuit</a></li>
        <li><a href="#/fakeNefturians">FakeNefturians — achat payant</a></li>
        <li><a href="#/fakeMeebits">FakeMeebits — claim avec signature</a></li>
      </ul>
    </section>
  )
}
