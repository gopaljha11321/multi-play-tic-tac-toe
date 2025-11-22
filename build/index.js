// Nakama Tic-Tac-Toe Server Module
/// <reference path="./node_modules/nakama-runtime/index.d.ts" />
const moduleName = "tictactoe";
const tickRate = 1;
const maxPlayers = 2;
const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8], // rows
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8], // columns
    [0, 4, 8],
    [2, 4, 6], // diagonals
];
function matchInit(ctx, logger, nk, params) {
    logger.info("Match initialized");
    const state = {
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
function matchJoinAttempt(ctx, logger, nk, dispatcher, tick, state, presence, metadata) {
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
function matchJoin(ctx, logger, nk, dispatcher, tick, state, presences) {
    for (const presence of presences) {
        logger.info("Player joined: %s", presence.userId);
        if (!state.playerOrder.includes(presence.userId)) {
            state.playerOrder.push(presence.userId);
            const mark = state.playerOrder.length === 1 ? "X" : "O";
            state.marks[presence.userId] = mark;
        }
    }
    // Update match label with current player count
    const label = JSON.stringify({
        name: "Tic-Tac-Toe",
        players: state.playerOrder.length,
        maxPlayers: maxPlayers,
    });
    dispatcher.matchLabelUpdate(label);
    // Broadcast updated state to all players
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
function matchLeave(ctx, logger, nk, dispatcher, tick, state, presences) {
    for (const presence of presences) {
        logger.info("Player left: %s", presence.userId);
        // Remove player from the game
        const index = state.playerOrder.indexOf(presence.userId);
        if (index > -1) {
            state.playerOrder.splice(index, 1);
            delete state.marks[presence.userId];
        }
    }
    // Update match label with current player count
    const label = JSON.stringify({
        name: "Tic-Tac-Toe",
        players: state.playerOrder.length,
        maxPlayers: maxPlayers,
    });
    dispatcher.matchLabelUpdate(label);
    return { state: state };
}
function matchLoop(ctx, logger, nk, dispatcher, tick, state, messages) {
    for (const message of messages) {
        const data = JSON.parse(nk.binaryToString(message.data));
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
        // Check if it's the sender's turn
        if (state.playerOrder[state.currentPlayerIndex] !== sender.userId) {
            const errorMsg = JSON.stringify({
                type: "error",
                message: "Not your turn",
            });
            dispatcher.broadcastMessage(1, errorMsg, [sender], null);
            continue;
        }
        // Check if game is over
        if (state.gameOver) {
            const errorMsg = JSON.stringify({
                type: "error",
                message: "Game is over",
            });
            dispatcher.broadcastMessage(1, errorMsg, [sender], null);
            continue;
        }
        // Check if position is valid
        if (data.position < 0 ||
            data.position > 8 ||
            state.board[data.position] !== null) {
            const errorMsg = JSON.stringify({
                type: "error",
                message: "Invalid move",
            });
            dispatcher.broadcastMessage(1, errorMsg, [sender], null);
            continue;
        }
        // Make the move
        state.board[data.position] = state.marks[sender.userId];
        logger.info("Player %s marked position %d", sender.userId, data.position);
        // Check for winner
        const winResult = checkWinner(state.board);
        if (winResult) {
            state.winner = sender.userId;
            state.winningLine = winResult;
            state.gameOver = true;
            logger.info("Player %s wins!", sender.userId);
        }
        else if (state.board.every((cell) => cell !== null)) {
            // Check for draw
            state.gameOver = true;
            logger.info("Game ended in a draw");
        }
        else {
            // Switch turn
            state.currentPlayerIndex =
                (state.currentPlayerIndex + 1) % state.playerOrder.length;
        }
        // Broadcast updated state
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
function matchTerminate(ctx, logger, nk, dispatcher, tick, state, graceSeconds) {
    logger.info("Match terminated");
    return { state: state };
}
function matchSignal(ctx, logger, nk, dispatcher, tick, state, data) {
    logger.info("Match signal received: %s", data);
    return { state: state };
}
function rpcListMatches(ctx, logger, nk, payload) {
    logger.info("Listing available matches");
    // Try listing ALL matches first (no filters)
    const limit = 100;
    const minSize = 0;
    const maxSize = 100; // Very high to get all matches
    // Try with authoritative = true
    logger.info("Searching for authoritative matches...");
    const authMatches = nk.matchList(limit, true, "", minSize, maxSize, "");
    logger.info("Found %d authoritative matches", authMatches.length);
    // Try with authoritative = false
    logger.info("Searching for non-authoritative matches...");
    const nonAuthMatches = nk.matchList(limit, false, "", minSize, maxSize, "");
    logger.info("Found %d non-authoritative matches", nonAuthMatches.length);
    // Combine both lists
    const allMatches = authMatches.concat(nonAuthMatches);
    logger.info("Found %d total matches (auth + non-auth)", allMatches.length);
    // Log all matches for debugging
    for (let i = 0; i < allMatches.length; i++) {
        logger.info("Match %d: id=%s, size=%d, label=%s, authoritative=%s", i, allMatches[i].matchId, allMatches[i].size, allMatches[i].label, authMatches.indexOf(allMatches[i]) >= 0 ? "true" : "false");
    }
    // Filter for matches with less than 2 players
    const availableMatches = allMatches.filter(function (match) {
        return match.size < 2;
    });
    logger.info("Found %d available matches (size < 2)", availableMatches.length);
    return JSON.stringify({
        matches: availableMatches,
    });
}
function rpcCreateMatch(ctx, logger, nk, payload) {
    logger.info("Creating authoritative match via RPC");
    // Create an authoritative match using the tictactoe module
    const matchId = nk.matchCreate(moduleName, {});
    logger.info("Created authoritative match: %s", matchId);
    return JSON.stringify({
        matchId: matchId,
    });
}
var InitModule = function (ctx, logger, nk, initializer) {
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
    // Register RPCs
    initializer.registerRpc("list_matches", rpcListMatches);
    initializer.registerRpc("create_match", rpcCreateMatch);
    logger.info("Tic-Tac-Toe match handler and RPCs registered");
};
function checkWinner(board) {
    for (const combo of winningCombinations) {
        const [a, b, c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return combo;
        }
    }
    return null;
}
