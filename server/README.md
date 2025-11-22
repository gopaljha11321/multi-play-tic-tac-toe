# 🎮 Tic-Tac-Toe with Nakama

A real-time multiplayer Tic-Tac-Toe game built with Nakama backend and React frontend.

## 📋 Features

- ✨ Real-time multiplayer gameplay
- 🎯 Automatic matchmaking
- 🔄 Game state synchronization
- 🎨 Modern, responsive UI
- 🏆 Win/Draw detection
- 🔁 Play again functionality
- 👥 Two-player support

## 🏗️ Architecture

- **Backend**: Nakama (running in Docker)
- **Server Module**: TypeScript (compiled to JavaScript)
- **Frontend**: React with TypeScript
- **Database**: PostgreSQL
- **Real-time Communication**: WebSocket

## 📁 Project Structure

```
Nakama/
├── docker-compose.yml      # Docker configuration
├── modules/                # Nakama server modules
│   ├── main.ts            # Tic-Tac-Toe game logic
│   ├── package.json       # Module dependencies
│   └── tsconfig.json      # TypeScript config
├── build/                 # Compiled server module
│   └── index.js          # Built game module
├── client/               # React frontend
│   ├── src/
│   │   ├── App.tsx       # Main game component
│   │   ├── App.css       # Game styles
│   │   ├── main.tsx      # React entry point
│   │   └── index.css     # Global styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
└── build-module.sh       # Build script
```

## 🚀 Getting Started

### Prerequisites

- Docker and Docker Compose
- Node.js (v18 or higher)
- npm or yarn

### 1. Start Nakama Server

```bash
# Start Docker containers
docker-compose up -d

# Check if containers are running
docker ps
```

You should see two containers running:

- `nakama` (port 7349, 7350, 7351)
- `postgres` (port 5432, 8080)

### 2. Build the Server Module

```bash
# On macOS/Linux
chmod +x build-module.sh
./build-module.sh

# On Windows
build-module.bat

# Or manually
cd modules
npm install
npx esbuild main.ts --bundle --outfile=../build/index.js --format=iife --global-name=InitModule
```

### 3. Restart Nakama (to load the module)

```bash
docker-compose restart nakama
```

### 4. Set Up and Run the Client

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

The client will be available at `http://localhost:3000`

## 🎮 How to Play

1. **Connect**: Open the app and enter your username
2. **Create or Find Match**:
   - Click "Create Match" to start a new game
   - Click "Find Match" to join matchmaking
3. **Share Match ID**: If you created a match, share the Match ID with a friend
4. **Play**: Take turns placing X's and O's
5. **Win Conditions**: Get three in a row (horizontal, vertical, or diagonal)
6. **Play Again**: Click "Play Again" after a game ends

## 🔧 Configuration

### Nakama Server Ports

- **7349**: gRPC API
- **7350**: HTTP API
- **7351**: Console UI (Access at http://localhost:7351)

### Nakama Console

Access the Nakama console at `http://localhost:7351`

- Username: `admin`
- Password: `password`

### Change Server Address

Edit `client/src/App.tsx` and update the Nakama client configuration:

```typescript
const nakamaClient = new Client("defaultkey", "localhost", "7350", false);
```

Change `'localhost'` to your server IP/domain if deploying remotely.

## 🐛 Troubleshooting

### Nakama not starting

```bash
# Check logs
docker-compose logs nakama

# Restart containers
docker-compose down
docker-compose up -d
```

### Module not loading

1. Ensure the module is built: `./build-module.sh`
2. Check that `build/index.js` exists
3. Restart Nakama: `docker-compose restart nakama`
4. Check Nakama logs for errors

### Client connection issues

1. Verify Nakama is running: `docker ps`
2. Check Nakama health: `curl http://localhost:7350`
3. Ensure ports 7349, 7350, 7351 are not in use
4. Clear browser cache and reload

### Match not connecting

1. Make sure both players are connected
2. Try creating a new match
3. Check browser console for errors
4. Verify WebSocket connection in Network tab

## 📝 Game Logic

The game follows standard Tic-Tac-Toe rules:

- Two players take turns
- First player is X, second player is O
- Players place their mark in empty cells
- First to get 3 in a row wins
- If all cells are filled without a winner, it's a draw

## 🔐 Security Notes

This is a development setup. For production:

1. Change the Nakama server key in `docker-compose.yml`
2. Update database credentials
3. Enable SSL/TLS for WebSocket connections
4. Implement proper authentication
5. Add rate limiting and validation

## 🛠️ Development

### Building for Production

```bash
# Build client
cd client
npm run build

# Serve the built files
npm run preview
```

### Modifying Game Logic

Edit `modules/main.ts` and rebuild:

```bash
./build-module.sh
docker-compose restart nakama
```

### Customizing UI

Edit files in `client/src/`:

- `App.tsx` - Game logic and components
- `App.css` - Game-specific styles
- `index.css` - Global styles

## 📚 Resources

- [Nakama Documentation](https://heroiclabs.com/docs/)
- [Nakama JavaScript SDK](https://github.com/heroiclabs/nakama-js)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)

## 🎯 Next Steps

Ideas for enhancement:

- [ ] Add user profiles and avatars
- [ ] Implement game history
- [ ] Add chat functionality
- [ ] Create a lobby system
- [ ] Add AI opponent
- [ ] Implement rankings/leaderboards
- [ ] Add sound effects
- [ ] Support for spectators
- [ ] Tournament mode
- [ ] Mobile app version

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Happy Gaming! 🎮**
