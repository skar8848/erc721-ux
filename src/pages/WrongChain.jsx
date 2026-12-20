import { Link } from 'react-router-dom'
import { useWallet } from '../lib/wallet.jsx'

export default function WrongChain() {
  const { switchToSepolia, chainId } = useWallet()
  return (
    <section className="error-page">
      <h1>⚠️ Mauvaise chaîne</h1>
      <p>
        Cette dApp fonctionne uniquement sur <strong>Sepolia</strong> (chainId 11155111).
        Tu es actuellement sur la chaîne {chainId ?? 'inconnue'}.
      </p>
      <button onClick={switchToSepolia}>Switch to Sepolia</button>
      <p><Link to="/">Retour à l'accueil</Link></p>
    </section>
  )
}
