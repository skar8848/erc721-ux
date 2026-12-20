import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { tokensOfOwner, read, fetchMetadata, resolveUri } from '../lib/chain.js'

export default function FakeNefturiansAddress() {
  const { address } = useParams()
  const [tokens, setTokens] = useState([])
  const [metas, setMetas] = useState({})

  useEffect(() => {
    tokensOfOwner('fakeNefturians', address).then(async (ids) => {
      setTokens(ids)
      for (const id of ids) {
        const uri = await read('fakeNefturians', 'tokenURI', [id])
        const m = await fetchMetadata(uri)
        setMetas((prev) => ({ ...prev, [id.toString()]: m }))
      }
    })
  }, [address])

  return (
    <section>
      <h1>FakeNefturians de {address.slice(0, 8)}…</h1>
      {tokens.length === 0 && <p>Aucun token.</p>}
      <div className="gallery">
        {tokens.map((id) => (
          <div key={id} className="card">
            {metas[id.toString()]?.image && <img src={resolveUri(metas[id.toString()].image)} alt={`#${id}`} loading="lazy" width="200" />}
            <p>#{id.toString()}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
