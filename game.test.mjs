import test from "node:test";
import assert from "node:assert/strict";
import { makeBowl, newGame, guessed, timeUp, player, word, NAMES, COMMON } from "./game.mjs";

test("bowl has 100 common words and three names, no duplicates", () => {
  const bowl = makeBowl();
  assert.equal(COMMON.length, 100);
  assert.equal(new Set(bowl).size, 103);
  assert.equal(bowl.filter((w) => NAMES.includes(w)).length, 3);
});

test("time up returns the word and passes to the other team", () => {
  const g = newGame([["a", "b"], ["c", "d"]], ["x", "y", "z"]);
  const [team, first] = [g.team, player(g)];
  g.phase = "play";
  guessed(g);
  assert.equal(g.scores[team], 1);
  const missed = word(g);
  timeUp(g);
  assert.ok(g.bowl.includes(missed));
  assert.equal(g.bowl.length, 2);
  assert.equal(g.team, 1 - team);
  assert.equal(g.phase, "ready");
  timeUp(g);
  assert.equal(g.team, team);
  assert.notEqual(player(g), first);
});

test("same words are played three rounds, then the game ends", () => {
  const g = newGame([["a"], ["b"]], ["x", "y"]);
  for (let round = 0; round < 3; round++) {
    assert.equal(g.round, round);
    assert.deepEqual([...g.bowl].sort(), ["x", "y"]);
    guessed(g);
    guessed(g);
  }
  assert.equal(g.phase, "over");
  assert.equal(g.scores[0] + g.scores[1], 6);
});

test("each round is one turn per player and replays only round 1's words", () => {
  const g = newGame([["a", "b"], ["c", "d"]], makeBowl());
  const seen = [];
  for (let turn = 0; turn < 4; turn++) {
    assert.equal(g.round, 0);
    seen.push(word(g));
    guessed(g);
    timeUp(g);
  }
  for (const round of [1, 2]) {
    assert.equal(g.round, round);
    assert.deepEqual([...g.bowl].sort(), [...seen].sort());
    for (let turn = 0; turn < 4; turn++) timeUp(g);
  }
  assert.equal(g.phase, "over");
});

test("a first round with no guesses still leaves words to play", () => {
  const g = newGame([["a"], ["b"]], ["x", "y"]);
  timeUp(g);
  timeUp(g);
  assert.equal(g.round, 1);
  assert.equal(g.bowl.length, 2);
});
