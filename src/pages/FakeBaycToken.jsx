import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { read, fetchMetadata, resolveUri } from '../lib/chain.js'

export default function FakeBaycToken() {
  const { tokenId } = useParams()
  const [meta, setMeta] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setMeta(null); setError(null); setLoading(true)
    read('fakeBAYC', 'ownerOf', [BigInt(tokenId)])
      .then(() => read('fakeBAYC', 'tokenURI', [BigInt(tokenId)]))
      .then((uri) => fetchMetadata(uri))
      .then((m) => { setMeta(m); setLoading(false) })
      .catch((e) => { setError('Ce token n\'existe pas (ou pas encore été minté).'); setLoading(false) })
  }, [tokenId])

  if (loading) return <section><h1>Token #{tokenId}</h1><p>Chargement…</p></section>
  if (error) return <section className="error-page"><h1>Token #{tokenId}</h1><p className="error">❌ {error}</p></section>

  const image = meta?.image ? resolveUri(meta.image) : null
  return (
    <section>
      <h1>Token #{tokenId}</h1>
      {image && <img src={image} alt={`FakeBAYC #${tokenId}`} loading="lazy" width="320" />}
      {meta?.attributes && (
        <table>
          <tbody>
            {meta.attributes.map((a, i) => (
              <tr key={i}><td>{a.trait_type}</td><td>{a.value}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
