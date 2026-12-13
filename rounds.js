// The logic of a scene's moments, a checked challenge and a workbench mission, like board.js
// is the logic of the workbench. No page here: the tests play whole scenes with plain lab states.
import { SIGNAL, X, Y } from './machine.js';

// One lesson's moments, one at a time. A moment the guess missed comes back once at the end.
// The buttons keep a fixed order of their own, worked out from their ids: the same on every
// visit and in both languages, with the answer not always first.
const weight = text => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
export const arranged = options => {
  const key = options.map(option => option.id).join();
  return [...options].sort((a, b) => weight(key + a.id) - weight(key + b.id));
};

// A slider or a button pressed again on the same case does not count as a new try.
const stuckAfter = 5;

export class Scene {
  constructor(lesson) {
    this.lesson = lesson;
    this.restart();
  }

  restart() {
    this.queue = this.lesson.rounds.map((_, index) => index);
    this.returned = new Set();
    this.position = 0;
    this.phase = 'ask';
    this.guess = null;
    this.result = null;
    this.seen = null;
    this.ways = new Map();
    this.tries = 0;
    this.lastTry = null;
  }

  get index() { return this.queue[this.position]; }
  get round() { return this.lesson.rounds[this.index]; }
  get finished() { return this.position >= this.queue.length; }
  // After a few changes on the lab that do not set up the case, the moment offers a hint and a
  // way past it.
  get stuck() { return this.phase === 'test' && this.tries >= stuckAfter; }
  get inLab() { return Boolean(this.round?.when); }
  get choices() { return this.round.choices ?? this.lesson.choices; }
  // A lab moment may read the lab its own way (chapter 2 reads numbers, patterns and messages).
  read(state) { return (this.round.read ?? this.lesson.answer)(state); }

  // A moment with a `fork` first asks which way the child goes (chapter 4: “Do you know what a
  // number with a dash in front is?”). Nothing is right or wrong there. A fork's `invite`
  // follows one answer with a second question (“Walk the planks anyway?”). The way stays for
  // that moment until the scene starts again.
  get way() { return this.ways.get(this.index) ?? null; }
  get inviting() { const { invite } = this.round?.fork ?? {}; return Boolean(invite) && this.way === invite.on; }
  get forking() {
    return Boolean(this.round?.fork) && this.phase === 'ask' && (!this.ways.has(this.index) || this.inviting);
  }

  take(id) {
    if (!this.forking) return;
    const { fork } = this.round;
    const options = this.inviting ? fork.invite.choices : fork.choices;
    if (!options.some(option => option.id === id)) return;
    this.ways.set(this.index, id);
    // A way in `skip` goes straight to the challenge (chapter 5: “I already know how to repeat”).
    if (fork.skip?.includes(id)) this.position = this.queue.length;
  }

  // The child picks a guess. A talk moment answers at once; a lab moment waits for the lab.
  choose(id, state) {
    if (this.finished || this.phase !== 'ask' || this.forking || !this.choices.some(option => option.id === id)) return;
    this.guess = id;
    if (!this.inLab) return this.settle(this.round.answer);
    this.phase = 'test';
    // Labs without a test button already show the case if it is set up.
    if (!this.lesson.needsTest && state && this.round.when(state)) this.settle(this.read(state), state);
  }

  // Every change on the lab comes here.
  see(state) {
    if (this.phase !== 'test') return;
    if (this.round.when(state)) return this.settle(this.read(state), state);
    const key = JSON.stringify(state);
    if (key !== this.lastTry) this.tries++;
    this.lastTry = key;
  }

  // “Skip this moment”: it goes to the end of the line once, like a guess that differs; the
  // second time it is left behind.
  pass() {
    if (this.phase !== 'test') return;
    if (!this.returned.has(this.index)) {
      this.returned.add(this.index);
      this.queue.push(this.index);
    }
    this.position++;
    this.ask();
  }

  // “I already know, on to the challenge”: the child who already knows does not have to repeat.
  skipToChallenge() {
    if (this.phase === 'ask') this.position = this.queue.length;
  }

  settle(actual, state = null) {
    const match = actual === this.guess;
    const again = !match && !this.returned.has(this.index);
    if (again) {
      this.returned.add(this.index);
      this.queue.push(this.index);
    }
    this.result = { actual, match, again };
    this.seen = state;
    this.phase = 'seen';
  }

  next() {
    if (this.phase !== 'seen') return;
    this.position++;
    this.ask();
  }

  ask() {
    this.phase = 'ask';
    this.guess = null;
    this.result = null;
    this.tries = 0;
    this.lastTry = null;
  }
}

// The lesson's “Try this”: the lab reaches the asked state, then (sometimes) one question.
export class Challenge {
  constructor(spec, done = false, random = Math.random) {
    this.spec = spec;
    this.memory = {};
    spec.setup?.(this.memory, random);
    this.reached = done;
    this.done = done;
    this.missed = false;
  }

  see(state) {
    if (this.done) return false;
    if (!this.reached && this.spec.reached(state, this.memory)) this.reached = true;
    if (this.reached && !this.spec.ask) this.done = true;
    return this.done;
  }

  // What the challenge asks right now, when it changes as the child goes (chapter 2's numbers).
  get prompt() { return this.spec.prompt?.(this.memory) ?? null; }
  get target() { return this.spec.target?.(this.memory) ?? null; }

  // The answer may depend on what the child set up (chapter 4's pixels). A challenge with
  // `again` asks once more on a new case before it is complete.
  answer(id) {
    if (this.done || !this.reached || !this.spec.ask) return false;
    const answer = typeof this.spec.answer === 'function' ? this.spec.answer(this.memory) : this.spec.answer;
    this.missed = id !== answer;
    if (this.missed) return false;
    if (this.spec.again?.(this.memory)) this.reached = false;
    else this.done = true;
    return this.done;
  }
}

// The Glowbox as a mission reads it, from Akita's Board model.
// The three switches make Akita's three-bit signal: A is worth 4, B 2, C 1. RAM and flash
// are the memory drawer of chapter 3 (null while empty). The CPU and its window (output) are
// chapter 4's clock and CPU, with the phase that comes next, as Akita's labs show it.
// Whole drawing commands finished: Akita's machine numbers each command's instructions with its group.
// The final HALT has no group, so standing on it means every command is done.
const commandsDone = machine => {
  const next = machine.program[machine.pc]?.group;
  return machine.halted || next == null ? Math.max(0, ...machine.program.map(item => item.group ?? 0)) : next - 1;
};

export const boardView = board => ({
  power: board.state.power, rule: board.state.rule,
  a: Boolean(board.state.switches[0]), b: Boolean(board.state.switches[1]), c: Boolean(board.state.switches[2]),
  signal: board.signal, lamp: board.lamp, ram: board.state.ram, flash: board.state.flash, output: board.state.output,
  cpu: board.cpu && {
    input: board.state.cpuInput, pc: board.cpu.pc, acc: board.cpu.acc, halted: board.cpu.halted,
    phase: board.cpu.halted ? 'Stopped' : board.cpu.phase, last: board.cpu.last?.op ?? null,
    next: board.cpu.halted ? null : (board.cpu.current ?? board.cpu.program[board.cpu.pc]).op
  },
  // Chapter 5's drawing screen: the number it was loaded with, Tico's square, the signal in its
  // RAM, the last command carried out and how many squares are lit. `tested` counts the parts.
  tested: board.state.tested,
  drawing: board.drawing && {
    input: board.state.drawInput, x: board.drawing.ram[X], y: board.drawing.ram[Y], signal: board.drawing.ram[SIGNAL],
    halted: board.drawing.halted, done: commandsDone(board.drawing), lit: board.drawing.pixels.reduce((count, bit) => count + bit, 0)
  }
});

// The chapter's workbench mission: one step at a time, shown to the visitor when ready.
// A step with `predict` first takes a guess, then shows what the Glowbox did (chapter 4).
export class Mission {
  constructor(spec, done = false) {
    this.spec = spec;
    this.position = done ? spec.steps.length : 0;
    this.missed = false;
    this.guess = null;
    this.result = null;
  }

  get step() { return this.spec.steps[this.position]; }
  get finished() { return this.position >= this.spec.steps.length; }
  get waiting() { return Boolean(this.step?.predict) && this.guess === null; }

  choose(id) {
    if (this.finished || !this.step.predict || this.result) return;
    if (this.step.predict.choices.some(option => option.id === id)) this.guess = id;
  }

  show(view) {
    if (this.finished || this.waiting || this.result) return false;
    this.missed = !this.step.ok(view);
    if (this.missed) return false;
    if (!this.step.predict) return this.advance();
    const actual = this.step.predict.read(view);
    this.result = { actual, match: actual === this.guess };
    return false;
  }

  // After a guessed step, the child reads what happened and moves on.
  next() {
    return this.result ? this.advance() : false;
  }

  advance() {
    this.position++;
    this.guess = null;
    this.result = null;
    return true;
  }
}

// What the practice remembers on this browser, apart from Akita's own keys.
const keys = { done: 'computer-workshop:challenges', lock: 'computer-workshop:lock' };

export function createStore(storage) {
  const read = key => {
    try { return storage?.getItem(key) ?? null; } catch { return null; }
  };
  const write = (key, value) => {
    try { storage?.setItem(key, value); } catch { /* Keep it for this visit only. */ }
  };
  let done;
  try {
    const saved = JSON.parse(read(keys.done));
    done = new Set(Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : []);
  } catch {
    done = new Set();
  }
  // On unless the adult turned it off in the guide (Leandro, 13/12/2026).
  let locked = read(keys.lock) !== 'off';
  return {
    isDone: id => done.has(id),
    complete(id) {
      done.add(id);
      write(keys.done, JSON.stringify([...done]));
    },
    get locked() { return locked; },
    set locked(value) {
      locked = Boolean(value);
      write(keys.lock, locked ? 'on' : 'off');
    }
  };
}
