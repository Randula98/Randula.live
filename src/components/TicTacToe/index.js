import { useEffect, useId, useState } from "react";
import "./game.css";

const winningLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
];

const emptyScores = { Player: 0, Computer: 0, Draws: 0 };
const emptyBoard = () => Array(9).fill(null);
const otherMark = (mark) => mark === "X" ? "O" : "X";

function getComputerMove(board, computerMark) {
    const openCells = board.flatMap((mark, index) => mark ? [] : [index]);
    for (const mark of [computerMark, otherMark(computerMark)]) {
        const move = openCells.find((index) =>
            winningLines.some((line) =>
                line.includes(index) && line.every((cell) => cell === index || board[cell] === mark)
            )
        );
        if (move !== undefined) return move;
    }
    return openCells[Math.floor(Math.random() * openCells.length)];
}

function playMove(game, index, mark) {
    if (game.result || game.turn !== mark || game.board[index]) return game;

    const board = [...game.board];
    board[index] = mark;
    const line = winningLines.find((cells) => cells.every((cell) => board[cell] === mark));
    const result = line ? mark : board.every(Boolean) ? "Draws" : null;
    const scoreKey = line ? (mark === game.playerMark ? "Player" : "Computer") : result;
    return {
        ...game,
        board,
        turn: otherMark(mark),
        line,
        result,
        scores: scoreKey ? { ...game.scores, [scoreKey]: game.scores[scoreKey] + 1 } : game.scores,
    };
}

export default function TicTacToe() {
    const titleId = useId();
    const [game, setGame] = useState(() => ({
        playerMark: null, board: emptyBoard(), turn: "X", line: null, result: null, scores: emptyScores,
    }));
    const { playerMark, board, turn, line, result, scores } = game;

    useEffect(() => {
        if (!game.playerMark || game.turn === game.playerMark || game.result) return;

        const timer = setTimeout(() => {
            const move = getComputerMove(game.board, game.turn);
            setGame((current) => current === game ? playMove(current, move, game.turn) : current);
        }, 450);

        return () => clearTimeout(timer);
    }, [game]);

    function reset(nextMark, clearScores = false) {
        setGame((current) => ({
            playerMark: nextMark,
            board: emptyBoard(),
            turn: "X",
            line: null,
            result: null,
            scores: clearScores ? emptyScores : current.scores,
        }));
    }

    let status = "Choose X or O to start";
    if (playerMark) status = turn === playerMark ? `Your turn (${playerMark})` : "Thinking…";
    if (result === "Draws") status = "It’s a draw!";
    if (result && result !== "Draws") status = result === playerMark ? "You win!" : "I win!";

    return (
        <section className="tic-tac-toe" aria-labelledby={titleId}>
            <div className="tic-tac-toe__info">
                <h3 id={titleId}>Tic-tac-toe</h3>
                <p>Beat me to three in a row. X goes first.</p>
                <dl className="tic-tac-toe__scores">
                    {Object.entries(scores).map(([label, score]) => (
                        <div key={label}>
                            <dt>{{ Player: "Your wins", Computer: "My wins", Draws: "Draws" }[label]}</dt>
                            <dd>{score}</dd>
                        </div>
                    ))}
                </dl>
                <div className="tic-tac-toe__actions">
                    {playerMark ? (
                        <>
                            <button type="button" onClick={() => reset(playerMark)}>New round</button>
                            <button type="button" onClick={() => reset(null)}>Change mark</button>
                            <button type="button" onClick={() => reset(playerMark, true)}>Reset scores</button>
                        </>
                    ) : (
                        <>
                            <button type="button" onClick={() => reset("X")}>Play as X</button>
                            <button type="button" onClick={() => reset("O")}>Play as O</button>
                        </>
                    )}
                </div>
            </div>
            <div>
                <p className="tic-tac-toe__status" role="status">{status}</p>
                <div className="tic-tac-toe__board" role="group" aria-label="Game board">
                    {board.map((mark, index) => (
                        <button
                            key={index}
                            type="button"
                            aria-label={`Row ${Math.floor(index / 3) + 1}, column ${index % 3 + 1}: ${mark || "empty"}`}
                            aria-disabled={Boolean(!playerMark || mark || result || turn !== playerMark)}
                            data-mark={mark}
                            data-winning={line?.includes(index) || undefined}
                            onClick={() => setGame((current) =>
                                current.playerMark ? playMove(current, index, current.playerMark) : current
                            )}
                        >
                            {mark === "X" ? "×" : mark}
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
