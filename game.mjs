export const ROUNDS = [
  { name: "Words and actions", rule: "Talk and act it out. Just never say the word itself." },
  { name: "Just actions", rule: "Act it out. No talking and no sounds." },
  { name: "Just one word", rule: "Say one single word. No acting." },
];

export const NAMES = ["Pari", "Noor", "Yari", "Milad", "Maysam", "Mahdi", "Negin"];
export const COMMON = `plane, car, train, bicycle, boat, bus, rocket, dog, cat, elephant, monkey, lion, snake, penguin, chicken,
  shark, spider, frog, horse, butterfly, pizza, ice cream, banana, burger, coffee, birthday cake, popcorn, egg, watermelon,
  spaghetti, phone, laptop, television, camera, umbrella, glasses, hat, shoes, backpack, key, clock, chair, bed, mirror,
  toothbrush, pillow, scissors, balloon, guitar, piano, drum, football, basketball, tree, flower, sun, moon, rain, snow,
  fire, beach, mountain, hospital, school, airport, supermarket, doctor, teacher, police officer, baby, king, pirate,
  ghost, robot, superhero, running, swimming, sleeping, dancing, cooking, crying, laughing, driving, fishing, singing,
  sneezing, jumping, painting, reading, taking a selfie, brushing teeth, washing dishes, climbing, boxing, skiing, yoga,
  door, book, bee, turtle`
  .split(",").map((w) => w.trim());

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// All 100 common words plus three of the family names.
export const makeBowl = () => shuffle([...COMMON, ...shuffle(NAMES).slice(0, 3)]);

// Everyone gets a turn each round; a smaller team's players go again to keep it even.
const turnsPerRound = (teams) => 2 * Math.max(teams[0].length, teams[1].length);

export function newGame(teams, words) {
  return {
    teams, words, bowl: shuffle(words), round: 0, scores: [0, 0], turns: [0, 0], used: [], turnsLeft: turnsPerRound(teams),
    team: Math.floor(Math.random() * 2), phase: "ready",
  };
}

export const player = (g) => g.teams[g.team][g.turns[g.team] % g.teams[g.team].length];
export const word = (g) => g.bowl.at(-1);

function endTurn(g) {
  g.turns[g.team]++;
  g.team = 1 - g.team;
  g.phase = "ready";
  g.turnsLeft--;
  if (g.bowl.length && g.turnsLeft) return;
  if (g.round === ROUNDS.length - 1) {
    g.phase = "over";
    return;
  }
  // Later rounds replay only the words guessed in round 1 (all of them if none were).
  if (g.round === 0 && g.used.length) g.words = g.used;
  g.round++;
  g.bowl = shuffle(g.words);
  g.turnsLeft = turnsPerRound(g.teams);
}

export function guessed(g) {
  g.scores[g.team]++;
  const w = g.bowl.pop();
  if (g.round === 0) g.used.push(w);
  if (!g.bowl.length) endTurn(g);
}

export function timeUp(g) {
  g.bowl = shuffle(g.bowl); // the unguessed word goes back in
  endTurn(g);
}
