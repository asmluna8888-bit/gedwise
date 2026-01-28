// src/subjects/math/linearRelationships.js

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function fmtSigned(n) {
  return n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
}

function makeExplanation({ goal, simplifiedSteps, officialSteps, whyItWorks }) {
  return { type: "math_dual_v1", goal, simplifiedSteps, officialSteps, whyItWorks };
}

function uniqueChoices(correct, makeWrong, count = 4) {
  const set = new Set([String(correct)]);
  const out = [correct];
  while (out.length < count) {
    const w = makeWrong();
    const s = String(w);
    if (!set.has(s)) {
      set.add(s);
      out.push(w);
    }
  }
  return shuffle(out);
}

function templateWord() {
  const m = pick([2, 3, 4, 5, -2, -3]);
  const b = randInt(-8, 8);
  const x = randInt(-5, 9);
  const y = m * x + b;

  const prompt =
    `A situation is modeled by y = ${m}x ${fmtSigned(b)}. ` +
    `What is y when x = ${x}?`;

  const choices = uniqueChoices(
    y,
    () => {
      const v = randInt(1, 4);
      if (v === 1) return m * x - b;
      if (v === 2) return m * x;
      if (v === 3) return (m + 1) * x + b;
      return (m - 1) * x + b;
    },
    4
  );

  return {
    skill: "Linear Relationships",
    prompt,
    choices,
    correctIndex: choices.findIndex((c) => c === y),
    explanationPack: makeExplanation({
      goal: "Find y from a linear rule.",
      simplifiedSteps: [
        `Plug x=${x} into y=${m}x ${fmtSigned(b)}.`,
        `${m}×${x}=${m * x}.`,
        `${m * x} ${fmtSigned(b)} = ${y}.`,
      ],
      officialSteps: ["Substitute x into the function.", "Compute using order of operations."],
      whyItWorks: "A function gives one output y for each input x.",
    }),
  };
}

function templateEquationSlope() {
  const m = pick([2, 3, 4, 5, -2, -3, -4]);
  const b = randInt(-9, 9);

  const prompt = `In y = ${m}x ${fmtSigned(b)}, what is the slope?`;
  const choices = uniqueChoices(
    m,
    () => {
      const v = randInt(1, 4);
      if (v === 1) return b;
      if (v === 2) return -m;
      if (v === 3) return m + 1;
      return m - 1;
    },
    4
  );

  return {
    skill: "Linear Relationships",
    prompt,
    choices,
    correctIndex: choices.findIndex((c) => c === m),
    explanationPack: makeExplanation({
      goal: "Identify slope from y=mx+b.",
      simplifiedSteps: ["Slope is the number touching x.", `So slope = ${m}.`],
      officialSteps: ["Recognize slope-intercept form.", "Read m."],
      whyItWorks: "m is the rate of change (rise/run).",
    }),
  };
}

function templateTable() {
  const m = pick([2, 3, 4, -2, -3]);
  const b = randInt(-6, 6);

  const x1 = randInt(-2, 3);
  const x2 = x1 + 1;
  const x3 = x2 + 2;

  const y1 = m * x1 + b;
  const y2 = m * x2 + b;
  const y3 = m * x3 + b;

  const askX = x2 + 3;
  const correct = m * askX + b;

  const prompt =
    "A table shows a linear relationship:\n\n" +
    `x: ${x1}, ${x2}, ${x3}\n` +
    `y: ${y1}, ${y2}, ${y3}\n\n` +
    `What is y when x = ${askX}?`;

  const choices = uniqueChoices(
    correct,
    () => {
      const v = randInt(1, 4);
      if (v === 1) return correct + m;
      if (v === 2) return correct - m;
      if (v === 3) return correct + 2;
      return correct - 2;
    },
    4
  );

  return {
    skill: "Linear Relationships",
    prompt,
    choices,
    correctIndex: choices.findIndex((c) => c === correct),
    explanationPack: makeExplanation({
      goal: "Extend a linear pattern from a table.",
      simplifiedSteps: [
        `When x goes +1, y changes by ${y2 - y1}.`,
        `From x=${x3} to x=${askX} is +${askX - x3} steps.`,
        `So y = ${y3} + (${askX - x3})×${y2 - y1} = ${correct}.`,
      ],
      officialSteps: ["Find Δy/Δx.", "Extend to the target x."],
      whyItWorks: "Linear tables have constant rate of change.",
    }),
  };
}

export function generateLinearRelationshipQuestion() {
  return pick([templateWord, templateEquationSlope, templateTable])();
}
