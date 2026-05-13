const API_BASE_URL = import.meta.env.VITE_POKEDEX_API_BASE_URL ?? 'http://localhost:8080'
const USE_PUBLIC_FALLBACK = (import.meta.env.VITE_POKEDEX_USE_PUBLIC_FALLBACK ?? 'true') === 'true'
const PAGE_SIZE = 12

const POKEMON_PATHS = ['/api/pokemons', '/pokemons', '/api/pokemon', '/pokemon']
const POKEMON_DETAIL_PATHS = ['/api/pokemons', '/pokemons', '/api/pokemon', '/pokemon']

function toPokemonId(value) {
  if (typeof value === 'number') {
    return value
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value.replace(/\D/g, ''))
    return Number.isNaN(parsed) ? null : parsed
  }
  return null
}

function getImageFromId(id) {
  if (!id) {
    return null
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
}

function normalizeTypes(rawPokemon) {
  if (!rawPokemon) {
    return []
  }
  if (Array.isArray(rawPokemon.types)) {
    return rawPokemon.types
      .map((type) => {
        if (typeof type === 'string') {
          return type.toLowerCase()
        }
        if (type?.name) {
          return String(type.name).toLowerCase()
        }
        if (type?.type?.name) {
          return String(type.type.name).toLowerCase()
        }
        return null
      })
      .filter(Boolean)
  }
  if (typeof rawPokemon.type === 'string') {
    return [rawPokemon.type.toLowerCase()]
  }
  return []
}

function normalizeStats(rawPokemon) {
  if (Array.isArray(rawPokemon?.stats)) {
    return rawPokemon.stats
      .map((item) => ({
        name: item?.name ?? item?.stat?.name ?? 'unknown',
        value: Number(item?.value ?? item?.base_stat ?? 0),
      }))
      .filter((item) => item.value >= 0)
  }

  const statKeys = ['hp', 'attack', 'defense', 'specialAttack', 'specialDefense', 'speed']
  const extracted = statKeys
    .filter((key) => Number.isFinite(rawPokemon?.[key]))
    .map((key) => ({
      name: key,
      value: Number(rawPokemon[key]),
    }))
  return extracted
}

function normalizePokemon(rawPokemon) {
  const id =
    toPokemonId(rawPokemon?.id) ??
    toPokemonId(rawPokemon?.pokemonId) ??
    toPokemonId(rawPokemon?.number) ??
    toPokemonId(rawPokemon?.url)
  const name = String(rawPokemon?.name ?? rawPokemon?.pokemonName ?? '').toLowerCase()

  return {
    id,
    name,
    image:
      rawPokemon?.imageUrl ??
      rawPokemon?.image ??
      rawPokemon?.sprite ??
      rawPokemon?.sprites?.other?.['official-artwork']?.front_default ??
      rawPokemon?.sprites?.front_default ??
      getImageFromId(id),
    types: normalizeTypes(rawPokemon),
    height: rawPokemon?.height ?? null,
    weight: rawPokemon?.weight ?? null,
    abilities:
      rawPokemon?.abilities?.map((ability) => ability?.name ?? ability?.ability?.name).filter(Boolean) ?? [],
    stats: normalizeStats(rawPokemon),
  }
}

function normalizeBackendListPayload(payload) {
  if (Array.isArray(payload)) {
    return { items: payload, total: payload.length }
  }

  const items =
    payload?.content ??
    payload?.items ??
    payload?.results ??
    payload?.pokemons ??
    payload?.data ??
    []

  const total =
    payload?.totalElements ??
    payload?.totalCount ??
    payload?.total ??
    payload?.count ??
    (Array.isArray(items) ? items.length : 0)

  return { items, total }
}

async function tryBackendList(params) {
  const query = new URLSearchParams()
  query.set('page', String(params.page))
  query.set('size', String(params.size))
  if (params.search) {
    query.set('search', params.search)
    query.set('name', params.search)
  }
  if (params.type && params.type !== 'all') {
    query.set('type', params.type)
  }

  for (const path of POKEMON_PATHS) {
    const url = `${API_BASE_URL}${path}?${query.toString()}`
    const response = await fetch(url)
    if (!response.ok) {
      continue
    }
    const payload = await response.json()
    return normalizeBackendListPayload(payload)
  }

  throw new Error('Backend indisponível para listagem')
}

async function fetchFromPokeApiList({ page, size, search, type }) {
  const offset = page * size
  const listResponse = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${size}`)
  if (!listResponse.ok) {
    throw new Error('Erro ao carregar PokéAPI')
  }

  const listPayload = await listResponse.json()
  const detailRequests = listPayload.results.map(async ({ name }) => {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`)
    if (!response.ok) {
      return null
    }
    return response.json()
  })

  let items = (await Promise.all(detailRequests)).filter(Boolean)
  if (search) {
    items = items.filter((pokemon) => pokemon.name.includes(search.toLowerCase()))
  }
  if (type && type !== 'all') {
    items = items.filter((pokemon) =>
      pokemon.types.some((entry) => entry?.type?.name?.toLowerCase() === type),
    )
  }

  return {
    items,
    total: listPayload.count ?? items.length,
  }
}

export async function fetchPokemonPage({ page = 0, size = PAGE_SIZE, search = '', type = 'all' } = {}) {
  const cleanedSearch = search.trim().toLowerCase()

  try {
    const { items, total } = await tryBackendList({
      page,
      size,
      search: cleanedSearch,
      type,
    })
    const normalizedItems = items.map(normalizePokemon)
    return { items: normalizedItems, total }
  } catch (error) {
    if (!USE_PUBLIC_FALLBACK) {
      throw error
    }
    const fallback = await fetchFromPokeApiList({
      page,
      size,
      search: cleanedSearch,
      type,
    })
    return {
      items: fallback.items.map(normalizePokemon),
      total: fallback.total,
    }
  }
}

async function tryBackendDetails(idOrName) {
  for (const path of POKEMON_DETAIL_PATHS) {
    const response = await fetch(`${API_BASE_URL}${path}/${idOrName}`)
    if (!response.ok) {
      continue
    }
    const payload = await response.json()
    return normalizePokemon(payload)
  }

  throw new Error('Backend indisponível para detalhes')
}

async function fetchFromPokeApiDetails(idOrName) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${idOrName}`)
  if (!response.ok) {
    throw new Error('Pokémon não encontrado')
  }
  const payload = await response.json()
  return normalizePokemon(payload)
}

export async function fetchPokemonDetails(idOrName) {
  try {
    return await tryBackendDetails(idOrName)
  } catch (error) {
    if (!USE_PUBLIC_FALLBACK) {
      throw error
    }
    return fetchFromPokeApiDetails(idOrName)
  }
}

export { PAGE_SIZE }
