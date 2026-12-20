# ERC721 UX 101 — dApp frontend

dApp du workshop **ERC721 UX 101** (Blockchain-101) : connexion wallet from scratch,
lecture/écriture de contrats ERC721 sur Sepolia, achat payant, claim par signature,
détection de chaîne et interface de cycle de vie des transactions.

## Fonctionnalités

- **Connexion wallet from scratch** : `window.ethereum` + `eth_requestAccounts`,
  abonnements aux événements `accountsChanged` / `chainChanged` (sans wagmi/RainbowKit)
- **WalletConnect v2** via `@walletconnect/ethereum-provider` directement (QR pour mobile)
- **Switch to Sepolia** : `wallet_switchEthereumChain` avec repli sur `wallet_addEthereumChain`
- **`/chain-info`** : chainId, dernier bloc, adresse connectée ; redirection automatique
  vers une page d'erreur si la chaîne n'est pas Sepolia
- **`/fakeBayc`** : nom de la collection, total minté, claim (`claimAToken()`) ;
  **`/fakeBayc/:tokenId`** : image + attributs via `tokenURI`, état d'erreur propre si
  le token n'existe pas ; **`/fakeBayc/gallery/:address`** : galerie d'une adresse
  avec images en lazy loading
- **`/fakeNefturians`** : prix courant en ETH + bouton d'achat (`buyAToken()` payable) ;
  **`/fakeNefturians/:address`** : tokens possédés
- **`/fakeMeebits`** : ids non réclamés lus depuis `FakeMeebitsClaimer`, sélection
  d'un token + signature et `claimAToken(tokenId, signature)`
- **Cycle de vie des transactions** : état en attente, succès avec lien Etherscan,
  gestion des reverts avec message lisible
- **ENS** : résolution inverse du nom principal de l'adresse connectée

## Stack

Vite + React + viem (lectures et encodage), aucun connecteur tiers pour la partie
wallet (c'est le but de l'exercice).

## Lancer

```bash
cp .env.example .env   # renseigner VITE_RPC_URL (et le projectId WalletConnect)
npm install
npm run dev
```

## Contrats (Sepolia)

| Contrat | Adresse |
|---|---|
| FakeBAYC | `0x262fc337408995376b35f950e98b7fB60CF691f5` |
| FakeNefturians | `0x4F4f92733eEEe8405764EaA6D2B7304B59642469` |
| FakeMeebits | `0x589d269675BE36E4cFc3a4e04c9E5dad2ef2C4d6` |
| FakeMeebitsClaimer | `0xA45C08F929dfEf9a2B3E9eB3A5f9728F594f215a` |
