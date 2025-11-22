import {
  useNakamaClient,
  useAuth,
  useMatchOperations,
  useGameSync,
} from "./hooks";
import {
  ConnectionStatus,
  LoginForm,
  MatchLobby,
  GameView,
} from "./components";
import "./App.css";

function App() {
  // Initialize Nakama client
  const client = useNakamaClient();

  // Authentication and connection management
  const {
    session,
    socket,
    connectionState,
    username,
    setUsername,
    errorMessage: authError,
    login,
    logout: performLogout,
  } = useAuth(client);

  // Match operations
  const {
    match,
    errorMessage: matchError,
    setErrorMessage: setMatchError,
    findMatch,
    createMatch,
    leaveMatch: performLeaveMatch,
    makeMove,
    resetGame,
    setMatch,
  } = useMatchOperations(socket);

  const { gameState, isMyTurn, myMark, opponentMark, myUserId } = useGameSync(
    socket,
    session,
    match,
    setMatch,
    setMatchError,
    () => {}
  );

  const errorMessage = authError || matchError;

  const logout = () => {
    performLogout();
    setMatch(null);
  };

  const leaveMatch = async () => {
    await performLeaveMatch();
  };

  return (
    <div className="app">
      <div className="header">
        <h1>🎮 Tic-Tac-Toe</h1>
        <ConnectionStatus state={connectionState} />
      </div>

      {!session ? (
        <LoginForm
          username={username}
          setUsername={setUsername}
          login={login}
          connectionState={connectionState}
        />
      ) : !match ? (
        <MatchLobby
          username={session.username || "Player"}
          createMatch={createMatch}
          findMatch={findMatch}
          logout={logout}
          errorMessage={errorMessage}
        />
      ) : (
        <GameView
          match={match}
          gameState={gameState}
          isMyTurn={isMyTurn}
          myMark={myMark}
          opponentMark={opponentMark}
          myUserId={myUserId}
          makeMove={(position) => makeMove(position, isMyTurn)}
          resetGame={resetGame}
          leaveMatch={leaveMatch}
          errorMessage={errorMessage}
        />
      )}
    </div>
  );
}

export default App;
