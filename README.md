# pokedexReact

Frontend React para o projeto **pokedexJavaSpring**:
- listagem em cards
- busca por nome
- filtro por tipo
- paginação
- painel de detalhes com stats

## Requisitos
- Node.js 20+ (recomendado)
- npm 10+

## Rodando localmente
```bash
npm install
npm run dev
```

## Integração com backend Spring
Crie um arquivo `.env` na raiz:

```bash
VITE_POKEDEX_API_BASE_URL=http://localhost:8080
VITE_POKEDEX_USE_PUBLIC_FALLBACK=true
```

- `VITE_POKEDEX_API_BASE_URL`: URL do backend `pokedexJavaSpring`
- `VITE_POKEDEX_USE_PUBLIC_FALLBACK`: quando `true`, usa PokéAPI pública se o backend estiver indisponível

## Scripts
- `npm run dev`: ambiente de desenvolvimento
- `npm run build`: build de produção
- `npm run lint`: lint com ESLint
