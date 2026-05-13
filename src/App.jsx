import { useEffect, useMemo, useState } from 'react'
import PokemonCard from './components/PokemonCard'
import PokemonDetails from './components/PokemonDetails'
import { TYPE_OPTIONS } from './constants/pokemon'
import { PAGE_SIZE, fetchPokemonDetails, fetchPokemonPage } from './services/pokemonApi'
import './App.css'

function App() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [page, setPage] = useState(0)
  const [pokemons, setPokemons] = useState([])
  const [total, setTotal] = useState(0)
  const [isLoadingList, setIsLoadingList] = useState(true)
  const [listError, setListError] = useState('')
  const [selectedPokemon, setSelectedPokemon] = useState(null)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / PAGE_SIZE)), [total])
  const selectedPokemonId = selectedPokemon?.id
  const selectedPokemonName = selectedPokemon?.name

  useEffect(() => {
    let isCancelled = false

    async function loadPokemonPage() {
      setIsLoadingList(true)
      setListError('')
      try {
        const response = await fetchPokemonPage({
          page,
          size: PAGE_SIZE,
          search,
          type,
        })
        if (isCancelled) {
          return
        }

        setPokemons(response.items)
        setTotal(response.total)
        setDetailsError('')

        setSelectedPokemon((current) => {
          if (response.items.length === 0) {
            return null
          }
          if (!current) {
            return response.items[0]
          }
          const existsInCurrentPage = response.items.some(
            (pokemon) => (current.id && pokemon.id === current.id) || pokemon.name === current.name,
          )
          return existsInCurrentPage ? current : response.items[0]
        })
      } catch {
        if (!isCancelled) {
          setPokemons([])
          setTotal(0)
          setListError(
            'Não foi possível carregar os Pokémon. Verifique o backend (pokedexJavaSpring) ou habilite fallback público.',
          )
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingList(false)
        }
      }
    }

    loadPokemonPage()

    return () => {
      isCancelled = true
    }
  }, [page, search, type])

  useEffect(() => {
    if (!selectedPokemonId && !selectedPokemonName) {
      return
    }

    let isCancelled = false

    async function loadDetails() {
      setIsLoadingDetails(true)
      setDetailsError('')
      try {
        const identifier = selectedPokemonId ?? selectedPokemonName
        const details = await fetchPokemonDetails(identifier)
        if (!isCancelled) {
          setSelectedPokemon(details)
        }
      } catch {
        if (!isCancelled) {
          setDetailsError('Não foi possível carregar os detalhes do Pokémon selecionado.')
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingDetails(false)
        }
      }
    }

    loadDetails()

    return () => {
      isCancelled = true
    }
  }, [selectedPokemonId, selectedPokemonName])

  function handleSearchChange(event) {
    setSearch(event.target.value)
    setPage(0)
  }

  function handleTypeChange(event) {
    setType(event.target.value)
    setPage(0)
  }

  function handleSelectPokemon(pokemon) {
    setSelectedPokemon(pokemon)
    setDetailsError('')
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Pokédex</h1>
          <p>Frontend React integrado ao projeto pokedexJavaSpring</p>
        </div>
      </header>

      <section className="filters">
        <label>
          Buscar Pokémon
          <input
            type="search"
            value={search}
            onChange={handleSearchChange}
            placeholder="Ex.: pikachu"
            aria-label="Buscar Pokémon"
          />
        </label>
        <label>
          Tipo
          <select value={type} onChange={handleTypeChange} aria-label="Filtrar por tipo">
            {TYPE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option === 'all' ? 'Todos' : option}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="content-grid">
        <div className="pokemon-list-wrapper">
          <div className="list-meta">
            <strong>{total}</strong> resultado(s)
          </div>

          {isLoadingList ? (
            <p className="status-message">Carregando Pokédex...</p>
          ) : null}
          {listError ? <p className="status-message status-message--error">{listError}</p> : null}

          {!isLoadingList && !listError && pokemons.length === 0 ? (
            <p className="status-message">Nenhum Pokémon encontrado para os filtros atuais.</p>
          ) : null}

          <div className="pokemon-grid">
            {pokemons.map((pokemon) => (
              <PokemonCard
                key={`${pokemon.id ?? pokemon.name}`}
                pokemon={pokemon}
                isSelected={
                  (selectedPokemon?.id && pokemon.id === selectedPokemon.id) || pokemon.name === selectedPokemon?.name
                }
                onSelect={handleSelectPokemon}
              />
            ))}
          </div>

          <div className="pagination">
            <button type="button" onClick={() => setPage((value) => Math.max(0, value - 1))} disabled={page === 0}>
              Anterior
            </button>
            <span>
              Página {page + 1} de {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(totalPages - 1, value + 1))}
              disabled={page + 1 >= totalPages}
            >
              Próxima
            </button>
          </div>
        </div>

        <PokemonDetails pokemon={selectedPokemon} isLoading={isLoadingDetails} error={detailsError} />
      </section>
    </main>
  )
}

export default App
