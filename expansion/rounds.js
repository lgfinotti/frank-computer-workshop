// The logic of a scene's moments, a checked challenge and a workbench mission.
// No page here: the tests play whole scenes with plain lab states.

// One lesson's moments, one at a time. A moment the guess missed comes back once at the end.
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
  }

  get index() { return this.queue[this.position]; }
  get round() { return this.lesson.rounds[this.index]; }
  get finished() { return this.position >= this.queue.length; }
  get inLab() { return Boolean(this.round?.when); }
  get choices() { return this.round.choices ?? this.lesson.choices; }

  // The child picks a guess. A talk moment answers at once; a lab moment waits for the lab.
  choose(id, state) {
    if (this.finished || this.phase !== 'ask' || !this.choices.some(option => option.id === id)) return;
    this.guess = id;
    if (!this.inLab) return this.settle(this.round.answer);
    this.phase = 'test';
    // Labs without a test button already show the case if it is set up.
    if (!this.lesson.needsTest && state && this.round.when(state)) this.settle(this.lesson.answer(state));
  }

  // Every change on the lab comes here.
  see(state) {
    if (this.phase === 'test' && this.round.when(state)) this.settle(this.lesson.answer(state));
  }

  settle(actual) {
    const match = actual === this.guess;
    const again = !match && !this.returned.has(this.index);
    if (again) {
      this.returned.add(this.index);
      this.queue.push(this.index);
    }
    this.result = { actual, match, again };
    this.phase = 'seen';
  }

  next() {
    if (this.phase !== 'seen') return;
    this.position++;
    this.phase = 'ask';
    this.guess = null;
    this.result = null;
  }
}

// The lesson's “Try this”: the lab reaches the asked state, then (sometimes) one question.
export class Challenge {
  constructor(spec, done = false) {
    this.spec = spec;
    this.memory = {};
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

  answer(id) {
    if (this.done || !this.reached || !this.spec.ask) return false;
    this.missed = id !== this.spec.answer;
    if (!this.missed) this.done = true;
    return this.done;
  }
}

// The Glowbox as a mission reads it, from Akita's Board model.
export const boardView = board => ({
  power: board.state.power, rule: board.state.rule,
  a: Boolean(board.state.switches[0]), b: Boolean(board.state.switches[1]), lamp: board.lamp
});

// The chapter's workbench mission: one step at a time, shown to the visitor when ready.
export class Mission {
  constructor(spec, done = false) {
    this.spec = spec;
    this.position = done ? spec.steps.length : 0;
    this.missed = false;
  }

  get step() { return this.spec.steps[this.position]; }
  get finished() { return this.position >= this.spec.steps.length; }

  show(view) {
    if (this.finished) return false;
    this.missed = !this.step.ok(view);
    if (!this.missed) this.position++;
    return !this.missed;
  }
}
