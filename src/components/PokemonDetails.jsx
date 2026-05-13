import { TYPE_COLORS } from '../constants/pokemon'

function toLabel(value) {
  if (!value) {
    return '-'
  }
  return String(value)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replaceAll('-', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatPokemonNumber(id) {
  if (!id) {
    return '#???'
  }
  return `#${String(id).padStart(3, '0')}`
}

function PokemonDetails({ pokemon, isLoading, error }) {
  if (isLoading) {
    return (
      <aside className="pokemon-details">
        <p className="status-message">Carregando detalhes...</p>
      </aside>
    )
  }

  if (!pokemon) {
    return (
      <aside className="pokemon-details">
        <p className="status-message">Selecione um Pokémon para ver os detalhes.</p>
      </aside>
    )
  }

  return (
    <aside className="pokemon-details">
      {error ? <p className="status-message status-message--error">{error}</p> : null}
      <header className="pokemon-details__header">
        <div>
          <small>{formatPokemonNumber(pokemon.id)}</small>
          <h2>{toLabel(pokemon.name)}</h2>
        </div>
        <img src={pokemon.image ?? 'https://placehold.co/240x240?text=?'} alt={pokemon.name} />
      </header>

      <section>
        <h3>Tipos</h3>
        <div className="pokemon-details__types">
          {pokemon.types.map((type) => (
            <span
              key={`${pokemon.id}-detail-${type}`}
              className="type-badge"
              style={{ backgroundColor: TYPE_COLORS[type] ?? '#a8a29e' }}
            >
              {toLabel(type)}
            </span>
          ))}
        </div>
      </section>

      <section className="pokemon-details__measurements">
        <div>
          <h3>Altura</h3>
          <p>{pokemon.height ? `${pokemon.height / 10} m` : '-'}</p>
        </div>
        <div>
          <h3>Peso</h3>
          <p>{pokemon.weight ? `${pokemon.weight / 10} kg` : '-'}</p>
        </div>
      </section>

      <section>
        <h3>Habilidades</h3>
        <p>{pokemon.abilities?.length ? pokemon.abilities.map(toLabel).join(', ') : '-'}</p>
      </section>

      <section>
        <h3>Base stats</h3>
        <ul className="stat-list">
          {(pokemon.stats ?? []).map((stat) => (
            <li key={`${pokemon.id}-${stat.name}`}>
              <span>{toLabel(stat.name)}</span>
              <div className="stat-bar">
                <div style={{ width: `${Math.min(100, (stat.value / 180) * 100)}%` }} />
              </div>
              <strong>{stat.value}</strong>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}

export default PokemonDetails
