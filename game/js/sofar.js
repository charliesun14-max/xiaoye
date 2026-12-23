// The story so far, in plain words: who you are, what's going on now, and what you've found out about your mother.
// Shown at the top of the family page. A clue goes in when you've really been told it, and it says who told you.
// To add one: [the test, given (done, V), what it says]. done(k) is true once that relative will speak for you.

import * as F from './family.js';

export const YOU = 'You\'re Kuei Yun\'s child. Your mother ran the first floor of the family\'s building until somebody shot her at the old fish market six years ago. Your aunt Lan sent you away, and you became a police officer. Tonight you\'ve come home undercover. The family doesn\'t know.';
const WANT = 'Inspector Gao, your boss, wants the family\'s ledger. It names everybody they\'ve ever bribed. Mr. Pan, a developer, wants the family\'s building, and somebody inside is helping him. You want to know who killed your mother.';

export const CLUES = [
  [(d, V) => d('conv'), 'Your mother bought matches the night she died, and she didn\'t smoke. (The Night Clerk)'],
  [(d, V) => d('dispatch'), 'Somebody phoned her that night and she went out alone. The call came from inside the family\'s building. (Uncle Chief)'],
  [(d, V) => V.x > 0, 'She was killed with a police gun. Somebody still leaves fresh white lilies where she died. (The old fish market)'],
  [(d, V) => d('paperie'), 'A forged note asked her to come to the fish market. Whoever wrote it is left-handed. (Ms. Quill)'],
  [(d, V) => d('book'), 'The account book from the year she died was stolen by an old man with a key, who smokes a pipe. (Old Mr. Shen)'],
  [(d, V) => d('cookery'), 'That night one of the family ordered dinner for two, ate alone, and washed his hands four times. (Mama Lin)'],
  [(d, V) => d('lan'), 'An old man has been paying to keep her jade ring from being sold. (Hsiao-Lan)'],
  [(d, V) => V.x > 2, 'The man who shot her is called the Ferryman. He used to be a policeman, and now he kills for Pan. A second man was with him, and she smiled at that man. (The temple)'],
  [(d, V) => V.x > 2, 'The old man who paid to have her killed is the one who leaves the lilies. (The Ferryman\'s driver)'],
  [(d, V) => d('bowling'), 'Pan has paid somebody in the family every month since she died. The payments are marked with a nine. (Ruby)'],
  [(d, V) => d('shrimpery'), 'The second man stood under the lamp, so she\'d walk up to him. She knew him. (Sixth Uncle)'],
  [(d, V) => d('photo2'), 'At her funeral, Uncle Nine shared an umbrella with a stranger who works for Pan. (Ah-Shan)'],
  [(d, V) => V.x > 3, 'Inspector Gao gave the Ferryman a watch for twenty years of service. They know each other. (The front doors)'],
  [(d, V) => d('studio'), 'A taxi driver took her there. An old man under the lamp waved him away. (Dax)'],
  [(d, V) => d('tarot'), 'Madame Violet drew the Nine, upside down. It means a friend who\'s lying to you.'],
  [(d, V) => d('library'), 'Uncle Nine calls Pan every night from the roof. He\'s also been Inspector Gao\'s informant for nineteen years. Gao knew she\'d be killed, and he let it happen. (Mrs. Page)'],
];
export const DANGER = [
  [(d, V) => (d('cafe') || d('hard') || d('planet') || V.x > 1) && !(V.x > 4), 'Pan is locking people up and shipping them out of the city.'],
  [(d, V) => V.x > 4, 'You got nine people out of Pan\'s tower. Pan says somebody your grandmother trusts is selling him the ledger at sunrise.'],
  [(d, V) => (d('bar') || (V.gao || 0) > 1) && V.ph < 4, 'Pan\'s men will attack the building at four in the morning, during the vote.'],
  [(d, V) => (d('netcafe') || (V.gao || 0) > 1) && V.ph < 4, 'The police know about the attack, and they aren\'t going to stop it.'],
  [(d, V) => V.sold, 'You told Inspector Gao about the wharf. The police raided it, and Ah-Kun drowned. He was nineteen.'],
];
const FLOOR = ['first', 'second', 'third', 'fourth', 'fifth'];
/** what's going on right now, and what to do about it */
export function now(V, need, cap) {
  if (!V.ph) return V.op ? 'Your grandmother, the head of the family, is waiting for you on the roof. Go up and talk to her.' : 'You\'re meeting Shen at the wharf. He\'s a police officer, and he\'s been undercover in your family for four years.';
  if (V.ph === 1) return `Your grandmother is dying. Tonight the family's five captains choose who takes over, and she wants it to be you. You need all five votes, one from each floor. ${V.rank ? `You have ${V.rank} so far` : 'You don\'t have any yet'}. ` + (V.x < V.rank ? 'Before the next captain will see you, there\'s a bigger job to do. Your friends will call.' : need > 0 ? `To get the captain of the ${FLOOR[V.rank]} floor to talk to you, do favors for ${need} more ${need === 1 ? 'person' : 'people'} there.` : `${cap} runs the ${FLOOR[V.rank]} floor, and is ready to talk to you.`);
  if (V.ph === 2) return 'You have all five votes. Go up to the roof, and tell your grandmother who betrayed your mother.';
  if (V.ph === 3) return V.beat ? 'You have Uncle Nine and the ledger. Decide what happens to it.' : 'It was Uncle Nine. He\'s run off with the ledger, and he\'s waiting on Elephant Mountain to sell it to Pan. Stop him.';
  return 'The night is over. You decided what happened to the ledger.';
}
export function soFar(jobs) {
  const V = jobs.fam, d = k => jobs.fam.m[k]?.s === 3, on = l => l.filter(c => c[0](d, V)).map(c => c[1]), f = Math.min(4, V.rank || 0);
  return { you: YOU, want: V.op || V.ph ? WANT : '', now: now(V, Math.max(0, 3 - jobs.done(f)), F.byKey[F.BRANCH[f].cap].n), clues: on(CLUES), danger: on(DANGER) };
}
