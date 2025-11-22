// Nakama Tic-Tac-Toe Server Module
/// <reference path="./node_modules/nakama-runtime/index.d.ts" />

interface MatchState {
  board: (string | null)[];
  marks: { [userId: string]: string };
  playerOrder: string[];
  currentPlayerIndex: number;
  winner: string | null;
  winningLine: number[] | null;
  gameOver: boolean;
}

interface MatchMessage {
  position?: number;
  reset?: boolean;
}

const moduleName = "tictactoe";
const tickRate = 1;
const maxPlayers = 2;

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function matchInit(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  params: { [key: string]: string }
): { state: MatchState; tickRate: number; label: string } {
  logger.info("Match initialized");

  const state: MatchState = {
    board: Array(9).fill(null),
    marks: {},
    playerOrder: [],
    currentPlayerIndex: 0,
    winner: null,
    winningLine: null,
    gameOver: false,
  };

  const label = JSON.stringify({
    name: "Tic-Tac-Toe",
    players: 0,
    maxPlayers: maxPlayers,
  });

  return {
    state: state,
    tickRate: tickRate,
    label: label,
  };
}

function matchJoinAttempt(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  dispatcher: nkruntime.MatchDispatcher,
  tick: number,
  state: MatchState,
  presence: nkruntime.Presence,
  metadata: { [key: string]: any }
): { state: MatchState; accept: boolean; rejectMessage?: string } | null {
  logger.info("Join attempt by user: %s", presence.userId);

  if (state.playerOrder.length >= maxPlayers) {
    return {
      state: state,
      accept: false,
      rejectMessage: "Match is full",
    };
  }

  return {
    state: state,
    accept: true,
  };
}

function matchJoin(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  dispatcher: nkruntime.MatchDispatcher,
  tick: number,
  state: MatchState,
  presences: nkruntime.Presence[]
): { state: MatchState } | null {
  for (const presence of presences) {
    logger.info("Player joined: %s", presence.userId);

    if (!state.playerOrder.includes(presence.userId)) {
      state.playerOrder.push(presence.userId);
      const mark = state.playerOrder.length === 1 ? "X" : "O";
      state.marks[presence.userId] = mark;
    }
  }

  const label = JSON.stringify({
    name: "Tic-Tac-Toe",
    players: state.playerOrder.length,
    maxPlayers: maxPlayers,
  });
  dispatcher.matchLabelUpdate(label);

  const message = JSON.stringify({
    type: "update",
    state: {
      board: state.board,
      marks: state.marks,
      playerOrder: state.playerOrder,
      currentPlayerIndex: state.currentPlayerIndex,
      winner: state.winner,
      winningLine: state.winningLine,
      gameOver: state.gameOver,
    },
  });

  dispatcher.broadcastMessage(1, message, null, null);

  return { state: state };
}

function matchLeave(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  dispatcher: nkruntime.MatchDispatcher,
  tick: number,
  state: MatchState,
  presences: nkruntime.Presence[]
): { state: MatchState } | null {
  for (const presence of presences) {
    logger.info("Player left: %s", presence.userId);
    // Remove player from the game
    const index = state.playerOrder.indexOf(presence.userId);
    if (index > -1) {
      state.playerOrder.splice(index, 1);
      delete state.marks[presence.userId];
    }
  }
  const label = JSON.stringify({
    name: "Tic-Tac-Toe",
    players: state.playerOrder.length,
    maxPlayers: maxPlayers,
  });
  dispatcher.matchLabelUpdate(label);

  return { state: state };
}

function matchLoop(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  dispatcher: nkruntime.MatchDispatcher,
  tick: number,
  state: MatchState,
  messages: nkruntime.MatchMessage[]
): { state: MatchState } | null {
  for (const message of messages) {
    const data: MatchMessage = JSON.parse(nk.binaryToString(message.data));
    const sender = message.sender;

    if (data.reset) {
      // Reset the game
      state.board = Array(9).fill(null);
      state.currentPlayerIndex = 0;
      state.winner = null;
      state.winningLine = null;
      state.gameOver = false;

      logger.info("Game reset by: %s", sender.userId);

      const response = JSON.stringify({
        type: "update",
        state: {
          board: state.board,
          marks: state.marks,
          playerOrder: state.playerOrder,
          currentPlayerIndex: state.currentPlayerIndex,
          winner: state.winner,
          winningLine: state.winningLine,
          gameOver: state.gameOver,
        },
      });

      dispatcher.broadcastMessage(1, response, null, null);
      continue;
    }

    if (typeof data.position !== "number") {
      continue;
    }

    if (state.playerOrder[state.currentPlayerIndex] !== sender.userId) {
      const errorMsg = JSON.stringify({
        type: "error",
        message: "Not your turn",
      });
      dispatcher.broadcastMessage(1, errorMsg, [sender], null);
      continue;
    }

    if (state.gameOver) {
      const errorMsg = JSON.stringify({
        type: "error",
        message: "Game is over",
      });
      dispatcher.broadcastMessage(1, errorMsg, [sender], null);
      continue;
    }

    if (
      data.position < 0 ||
      data.position > 8 ||
      state.board[data.position] !== null
    ) {
      const errorMsg = JSON.stringify({
        type: "error",
        message: "Invalid move",
      });
      dispatcher.broadcastMessage(1, errorMsg, [sender], null);
      continue;
    }

    state.board[data.position] = state.marks[sender.userId];
    logger.info("Player %s marked position %d", sender.userId, data.position);

    const winResult = checkWinner(state.board);
    if (winResult) {
      state.winner = sender.userId;
      state.winningLine = winResult;
      state.gameOver = true;
      logger.info("Player %s wins!", sender.userId);
    } else if (state.board.every((cell) => cell !== null)) {
      state.gameOver = true;
      logger.info("Game ended in a draw");
    } else {
      state.currentPlayerIndex =
        (state.currentPlayerIndex + 1) % state.playerOrder.length;
    }

    const response = JSON.stringify({
      type: "update",
      state: {
        board: state.board,
        marks: state.marks,
        playerOrder: state.playerOrder,
        currentPlayerIndex: state.currentPlayerIndex,
        winner: state.winner,
        winningLine: state.winningLine,
        gameOver: state.gameOver,
      },
    });

    dispatcher.broadcastMessage(1, response, null, null);
  }

  return { state: state };
}

function matchTerminate(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  dispatcher: nkruntime.MatchDispatcher,
  tick: number,
  state: MatchState,
  graceSeconds: number
): { state: MatchState } | null {
  logger.info("Match terminated");
  return { state: state };
}

function matchSignal(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  dispatcher: nkruntime.MatchDispatcher,
  tick: number,
  state: MatchState,
  data: string
): { state: MatchState; data?: string } | null {
  logger.info("Match signal received: %s", data);
  return { state: state };
}

function rpcListMatches(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  payload: string
): string {
  logger.info("Listing available matches");

  const limit = 100;
  const minSize = 0;
  const maxSize = 100;

  logger.info("Searching for authoritative matches...");
  const authMatches = nk.matchList(limit, true, "", minSize, maxSize, "");
  logger.info("Found %d authoritative matches", authMatches.length);

  logger.info("Searching for non-authoritative matches...");
  const nonAuthMatches = nk.matchList(limit, false, "", minSize, maxSize, "");
  logger.info("Found %d non-authoritative matches", nonAuthMatches.length);

  const allMatches = authMatches.concat(nonAuthMatches);
  logger.info("Found %d total matches (auth + non-auth)", allMatches.length);

  for (let i = 0; i < allMatches.length; i++) {
    logger.info(
      "Match %d: id=%s, size=%d, label=%s, authoritative=%s",
      i,
      allMatches[i].matchId,
      allMatches[i].size,
      allMatches[i].label,
      authMatches.indexOf(allMatches[i]) >= 0 ? "true" : "false"
    );
  }

  const availableMatches = allMatches.filter(function (match) {
    return match.size < 2;
  });

  logger.info("Found %d available matches (size < 2)", availableMatches.length);

  return JSON.stringify({
    matches: availableMatches,
  });
}

function rpcCreateMatch(
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  payload: string
): string {
  logger.info("Creating authoritative match via RPC");

  const matchId = nk.matchCreate(moduleName, {});

  logger.info("Created authoritative match: %s", matchId);

  return JSON.stringify({
    matchId: matchId,
  });
}

var InitModule: nkruntime.InitModule = function (
  ctx: nkruntime.Context,
  logger: nkruntime.Logger,
  nk: nkruntime.Nakama,
  initializer: nkruntime.Initializer
) {
  logger.info("Tic-Tac-Toe module loaded");
  logger.info("Registering match handler with name: %s", moduleName);

  initializer.registerMatch(moduleName, {
    matchInit: matchInit,
    matchJoinAttempt: matchJoinAttempt,
    matchJoin: matchJoin,
    matchLeave: matchLeave,
    matchLoop: matchLoop,
    matchTerminate: matchTerminate,
    matchSignal: matchSignal,
  });

  logger.info("Match handler registered successfully for: %s", moduleName);

  initializer.registerRpc("list_matches", rpcListMatches);
  initializer.registerRpc("create_match", rpcCreateMatch);

  logger.info("Tic-Tac-Toe match handler and RPCs registered");
};

function checkWinner(board: (string | null)[]): number[] | null {
  for (const combo of winningCombinations) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return combo;
    }
  }
  return null;
}
