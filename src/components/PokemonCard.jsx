import { TYPE_COLORS } from '../constants/pokemon'

function formatPokemonNumber(id) {
  if (!id) {
    return '#???'
  }
  return `#${String(id).padStart(3, '0')}`
}

function toLabel(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function PokemonCard({ pokemon, isSelected, onSelect }) {
  return (
    <button
      type="button"
      className={`pokemon-card ${isSelected ? 'is-selected' : ''}`}
      onClick={() => onSelect(pokemon)}
    >
      <div className="pokemon-card__header">
        <span>{formatPokemonNumber(pokemon.id)}</span>
      </div>
      <img
        src={pokemon.image ?? 'https://placehold.co/240x240?text=?'}
        alt={pokemon.name}
        className="pokemon-card__image"
        loading="lazy"
      />
      <h3>{toLabel(pokemon.name)}</h3>
      <div className="pokemon-card__types">
        {pokemon.types.length === 0 && <span className="type-badge type-badge--neutral">Unknown</span>}
        {pokemon.types.map((type) => (
          <span
            key={`${pokemon.id}-${type}`}
            className="type-badge"
            style={{ backgroundColor: TYPE_COLORS[type] ?? '#a8a29e' }}
          >
            {toLabel(type)}
          </span>
        ))}
      </div>
    </button>
  )
}

export default PokemonCard
