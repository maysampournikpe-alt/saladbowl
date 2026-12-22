import test from "node:test";
import assert from "node:assert/strict";
import { makeBowl, newGame, guessed, timeUp, player, word, NAMES, BOWL_SIZE } from "./game.mjs";

test("bowl keeps player words, adds some names, has no duplicates", () => {
  const bowl = makeBowl(["PLANE", "volcano"]);
  assert.equal(bowl.length, BOWL_SIZE);
  assert.ok(bowl.includes("PLANE") && bowl.includes("volcano"));
  assert.equal(new Set(bowl.map((w) => w.toLowerCase())).size, BOWL_SIZE);
  assert.equal(bowl.filter((w) => NAMES.includes(w)).length, 3);
  const many = Array.from({ length: 40 }, (_, i) => `w${i}`);
  assert.deepEqual(makeBowl(many).sort(), many.sort());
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
