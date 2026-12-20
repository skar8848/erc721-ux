import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { tokensOfOwner, read, fetchMetadata, resolveUri } from '../lib/chain.js'

export default function FakeBaycGallery() {
  const { address } = useParams()
  const [tokens, setTokens] = useState([])
  const [metas, setMetas] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    tokensOfOwner('fakeBAYC', address)
      .then(async (ids) => {
        setTokens(ids)
        // métadonnées chargées paresseusement, image par image
        for (const id of ids) {
          const uri = await read('fakeBAYC', 'tokenURI', [id])
          const m = await fetchMetadata(uri)
          setMetas((prev) => ({ ...prev, [id.toString()]: m }))
        }
      })
      .finally(() => setLoading(false))
  }, [address])

  return (
    <section>
      <h1>Galerie FakeBAYC de {address.slice(0, 8)}…</h1>
      {loading && <p>Chargement…</p>}
      {!loading && tokens.length === 0 && <p>Aucun token pour cette adresse.</p>}
      <div className="gallery">
        {tokens.map((id) => (
          <Link key={id} to={`/fakeBayc/${id}`} className="card">
            {metas[id.toString()]?.image ? (
              <img src={resolveUri(metas[id.toString()].image)} alt={`#${id}`} loading="lazy" width="200" />
            ) : (
              <div className="placeholder">#{id.toString()}</div>
            )}
            <p>#{id.toString()}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
