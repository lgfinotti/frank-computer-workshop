// The small shapes the chapters are written in, each text a pair [English, Portuguese] as in
// Akita's lessons.js.
export const choice = (id, en, pt) => ({ id, text: [en, pt] });
export const line = (speaker, en, pt) => ({ speaker, text: [en, pt] });
// Lab moments: the character sets a scene, the child guesses, then sets the case in the lab.
// `when` says the case is on the lab; `answer` reads what the lab shows.
// A lab moment may also read the lab its own way (`read`) and say what it saw (`results`).
export const lab = (say, ask, set, when, more = {}) => ({ say, ask, set, when, ...more });
// Talk moments: a question about the scene, answered with an explanation.
export const talk = (say, ask, choices, answer, explain) => ({ say, ask, choices, answer, explain });
export const number = n => choice(String(n), String(n), String(n));
// A number on Tico's planks, with the minus sign a child writes.
export const signed = n => n < 0 ? '−' + -n : String(n);
