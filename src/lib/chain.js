import { createPublicClient, http } from 'viem'
import { CONTRACTS } from './constants'

// Client public Sepolia (RPC via variable d'env, repli sur un RPC public)
export const publicClient = createPublicClient({
  transport: http(import.meta.env.VITE_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com'),
})

/** Lit une fonction d'un contrat du TD. */
export function read(contractName, functionName, args = []) {
  const c = CONTRACTS[contractName]
  return publicClient.readContract({
    address: c.address,
    abi: c.abi,
    functionName,
    args,
  })
}

/** Récupère les token ids possédés par une adresse (via tokenOfOwnerByIndex). */
export async function tokensOfOwner(contractName, owner) {
  const c = CONTRACTS[contractName]
  const balance = await publicClient.readContract({
    address: c.address, abi: c.abi, functionName: 'balanceOf', args: [owner],
  })
  const ids = []
  for (let i = 0n; i < balance; i++) {
    const id = await publicClient.readContract({
      address: c.address, abi: c.abi, functionName: 'tokenOfOwnerByIndex', args: [owner, i],
    })
    ids.push(id)
  }
  return ids
}

/** Résout une ipfs:// vers une gateway publique. */
export function resolveUri(uri) {
  if (!uri) return null
  if (uri.startsWith('ipfs://')) {
    return uri.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/')
  }
  return uri
}

/** Charge le JSON de métadonnées d'un token (avec bascule de gateway). */
export async function fetchMetadata(uri) {
  const url = resolveUri(uri)
  if (!url) return null
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('Métadonnées inaccessibles')
    return await res.json()
  } catch {
    if (url.includes('gateway.pinata.cloud')) {
      const fallback = url.replace('gateway.pinata.cloud', 'ipfs.io')
      const res2 = await fetch(fallback)
      if (!res2.ok) throw new Error('Métadonnées inaccessibles')
      return await res2.json()
    }
    throw new Error('Métadonnées inaccessibles')
  }
}
