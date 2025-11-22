# Tic-Tac-Toe Client

A production-ready multiplayer Tic-Tac-Toe game client built with React, TypeScript, and Clean Architecture principles.

## Quick Start

### Prerequisites

- Node.js 16+ and npm
- Nakama server running (see `/server` directory)

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens at `http://localhost:5173`

### Production Build

```bash
npm run build
npm run preview
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed documentation.

## Custom Hooks

### `useNakama`

Handles authentication and connection management.

```typescript
const { session, connectionState, login, logout } = useNakama();
```

### `useSocket`

Manages WebSocket connection lifecycle.

```typescript
const { socket, isConnected, disconnect } = useSocket(session, connectionState);
```

### `useMatch`

Handles match operations (create, find, join, leave).

```typescript
const { match, createMatch, findMatch, leaveMatch } = useMatch(socket);
```

### `useGameState`

Manages real-time game state synchronization.

```typescript
const { gameState, isMyTurn } = useGameState(socket, session, match);
```

### `usePlayerInfo`

Computes player information from game state.

```typescript
const playerInfo = usePlayerInfo(gameState, session);
```

## Components

All components are modular, reusable, and follow single responsibility principle:

- **ConnectionStatus** - Visual connection indicator
- **LoginForm** - Authentication form
- **MatchLobby** - Match creation/finding interface
- **GameBoard** - Interactive game board
- **GameStatus** - Game state display
- **PlayerCard** - Player info card
- **GameView** - Complete game container
- **ErrorMessage** - Error notifications

## Configuration

Edit `src/core/config/nakama.config.ts`:

```typescript
export const NAKAMA_CONFIG = {
  serverKey: "defaultkey",
  host: "localhost",
  port: "7350",
  useSSL: false,
  persistSession: true,
};
```

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Nakama JS SDK** - Multiplayer backend
- **CSS3** - Styling

## Code Quality

- ✅ TypeScript strict mode
- ✅ ESLint configured
- ✅ Clean Architecture
- ✅ Custom hooks pattern
- ✅ Component composition
- ✅ Error boundaries
- ✅ Proper cleanup in effects

## Best Practices

1. **Separation of Concerns** - Business logic in hooks, UI in components
2. **Type Safety** - Full TypeScript coverage
3. **Immutability** - Immutable state updates
4. **Error Handling** - Graceful error handling
5. **Clean Code** - Self-documenting code with clear naming
6. **Reusability** - DRY principle followed
7. **Performance** - Memoization where needed

## Development Guidelines

### Adding a New Feature

1. Define types in `domain/entities`
2. Create service methods in `data/services`
3. Build custom hook in `presentation/hooks`
4. Create UI components in `presentation/components`
5. Integrate in `App.tsx`

### Component Guidelines

- Keep components small and focused
- Use props for configuration
- Avoid business logic in components
- Use TypeScript interfaces for props
- Include CSS module per component

### Hook Guidelines

- One responsibility per hook
- Return stable references (useCallback/useMemo)
- Clean up effects properly
- Handle errors gracefully
- Document complex logic

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Contributing

1. Follow the existing architecture
2. Maintain type safety
3. Write clean, self-documenting code
4. Keep components small and focused
5. Use custom hooks for logic
6. Document complex features

## Support

For issues or questions, please check the documentation or create an issue.
