import { Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom'
import { useWallet } from './lib/wallet.jsx'
import Home from './pages/Home.jsx'
import ChainInfo from './pages/ChainInfo.jsx'
import WrongChain from './pages/WrongChain.jsx'
import FakeBayc from './pages/FakeBayc.jsx'
import FakeBaycToken from './pages/FakeBaycToken.jsx'
import FakeBaycGallery from './pages/FakeBaycGallery.jsx'
import FakeNefturians from './pages/FakeNefturians.jsx'
import FakeNefturiansAddress from './pages/FakeNefturiansAddress.jsx'
import FakeMeebits from './pages/FakeMeebits.jsx'

function Header() {
  const { account, ensName, isSepolia, connectInjected, connectWalletConnect, switchToSepolia } = useWallet()
  return (
    <header>
      <nav>
        <NavLink to="/">TD ERC721 UX</NavLink>
        <NavLink to="/chain-info">Chain Info</NavLink>
        <NavLink to="/fakeBayc">FakeBAYC</NavLink>
        <NavLink to="/fakeNefturians">FakeNefturians</NavLink>
        <NavLink to="/fakeMeebits">FakeMeebits</NavLink>
      </nav>
      <div className="wallet">
        {account ? (
          <>
            <span className="pill">{ensName ?? `${account.slice(0, 6)}…${account.slice(-4)}`}</span>
            {!isSepolia && <button onClick={switchToSepolia}>Switch to Sepolia</button>}
          </>
        ) : (
          <>
            <button onClick={connectInjected}>Connecter le wallet</button>
            <button onClick={connectWalletConnect}>WalletConnect</button>
          </>
        )}
      </div>
    </header>
  )
}

/** Redirige vers la page d'erreur si la chaîne connectée n'est pas Sepolia. */
function SepoliaGuard({ children }) {
  const { account, chainId, isSepolia } = useWallet()
  const location = useLocation()
  if (account && chainId && !isSepolia && location.pathname !== '/wrong-chain') {
    return <Navigate to="/wrong-chain" replace />
  }
  return children
}

export default function App() {
  return (
    <div className="app">
      <Header />
      <main>
        <SepoliaGuard>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chain-info" element={<ChainInfo />} />
            <Route path="/wrong-chain" element={<WrongChain />} />
            <Route path="/fakeBayc" element={<FakeBayc />} />
            <Route path="/fakeBayc/gallery/:address" element={<FakeBaycGallery />} />
            <Route path="/fakeBayc/:tokenId" element={<FakeBaycToken />} />
            <Route path="/fakeNefturians" element={<FakeNefturians />} />
            <Route path="/fakeNefturians/:address" element={<FakeNefturiansAddress />} />
            <Route path="/fakeMeebits" element={<FakeMeebits />} />
          </Routes>
        </SepoliaGuard>
      </main>
    </div>
  )
}
