// The story so far, in plain words: who you are, what's going on now, and what you've found out about your mother.
// Shown at the top of the family page. A clue goes in when you've really been told it, and it says who told you.
// To add one: [the test, given (done, V), what it says]. done(k) is true once that relative will speak for you.

import * as F from './family.js';
import { MISSIONS, past } from './chapters.js';

export const YOU = 'You\'re Kuei Yun\'s child. Your mother ran the first floor of the family\'s building until somebody shot her at the old fish market six years ago. Your aunt Lan sent you away, and you became a police officer. Now you\'ve come home undercover. The family doesn\'t know.';
const WANT = 'Inspector Gao, your boss, wants the family\'s ledger. It names everybody they\'ve ever bribed. Mr. Pan, a developer, wants the family\'s building, and somebody inside is helping him. You want to know who killed your mother.';

export const CLUES = [
  [(d, V) => d('conv'), 'Your mother bought matches the night she died, and she didn\'t smoke. (The Night Clerk)'],
  [(d, V) => d('dispatch'), 'Somebody phoned her that night and she went out alone. The call came from inside the family\'s building. (Uncle Chief)'],
  [(d, V) => past(V, 'boat'), 'A police boat was sitting off the fish market with its lights off before the shot was fired. (Old Tu, the fisherman)'],
  [(d, V) => past(V, 'lamp'), 'She was killed with a police gun. Somebody still leaves fresh white lilies where she died. (The old fish market)'],
  [(d, V) => past(V, 'names'), 'The week she died, she had two new passports made: one for her, and one for you. She was going to leave, and take you with her. (Ms. Quill\'s notebook)'],
  [(d, V) => d('paperie'), 'A forged note asked her to come to the fish market. Whoever wrote it is left-handed. (Ms. Quill)'],
  [(d, V) => d('book'), 'The account book from the year she died was stolen by an old man with a key, who smokes a pipe. (Old Mr. Shen)'],
  [(d, V) => d('cookery'), 'That night one of the family ordered dinner for two, ate alone, and washed his hands four times. (Mama Lin)'],
  [(d, V) => d('lan'), 'An old man has been paying to keep her jade ring from being sold. (Hsiao-Lan)'],
  [(d, V) => past(V, 'envelopes'), 'The man who shot her is called the Ferryman. He used to be a policeman, and now he kills for Pan. A second man was with him, and she smiled at that man. (The temple)'],
  [(d, V) => past(V, 'envelopes'), 'The old man who paid to have her killed is the one who leaves the lilies. (The Ferryman\'s driver)'],
  [(d, V) => d('bowling'), 'Pan has paid somebody in the family every month since she died. The payments are marked with a nine. (Ruby)'],
  [(d, V) => d('shrimpery'), 'The second man stood under the lamp, so she\'d walk up to him. She knew him. (Sixth Uncle)'],
  [(d, V) => d('photo2'), 'At her funeral, Uncle Nine shared an umbrella with a stranger who works for Pan. (Ah-Shan)'],
  [(d, V) => past(V, 'families'), 'Inspector Gao gave the Ferryman a watch for twenty years of service. They know each other. (The front doors)'],
  [(d, V) => d('studio'), 'A taxi driver took her there. An old man under the lamp waved him away. (Dax)'],
  [(d, V) => past(V, 'laundry'), 'Nine days before she died, your mother mailed a parcel to a dry cleaner in Seoul. The same day, she mailed one to Shanghai. (Ms. Quill\'s receipts)'],
  [(d, V) => past(V, 'lathe'), 'Six police pistols that were supposed to be melted down were rebuilt in Seoul and sold to Pan. One of them killed her. Inspector Gao signed the paper that said they\'d been destroyed. (Master Yang\'s order book)'],
  [(d, V) => past(V, 'bridge'), 'Pan\'s people first hired somebody else to kill her. She came to Taipei, had lunch with your mother, and couldn\'t do it. She never warned her. (Noh Mi-kyung)'],
  [(d, V) => past(V, 'payroll'), 'Your mother asked Pan\'s bookkeeper in Shanghai to copy the payroll, and he hid it in his wall for six years. He\'s dead now. (Mr. Gu)'],
  [(d, V) => past(V, 'clock'), 'Pan\'s side paid Inspector Gao four times. The first payment came eight days before she died. (Tao Zhenhai)'],
  [(d, V) => past(V, 'clock'), 'Somebody in your own family has been paid the same amount every month for six years. The payroll doesn\'t give a name, only a nine. (Mr. Gu\'s notebooks)'],
  [(d, V) => past(V, 'fare'), 'The old man under the lamp had a pipe, and he waved the way you\'d wave to family. She had a box of matches in her hand, and she said they were a present. (Uncle Lin, the taxi driver)'],
  [(d, V) => past(V, 'doctor'), 'An ambulance was called for her eleven minutes before she was shot, from a police radio. The police knew. (Dr. Kao)'],
  [(d, V) => d('tarot'), 'Madame Violet drew the Nine, upside down. It means a friend who\'s lying to you.'],
  [(d, V) => d('library'), 'Uncle Nine calls Pan every night from the roof. He\'s also been Inspector Gao\'s informant for nineteen years. Gao knew she\'d be killed, and he let it happen. (Mrs. Page)'],
];
export const DANGER = [
  [(d, V) => (d('cafe') || d('hard') || d('planet') || past(V, 'padlocks')) && !past(V, 'ninth'), 'Pan is locking people up and shipping them out of the city.'],
  [(d, V) => past(V, 'nightboat'), 'You stopped the boat Pan was using to ship people out. Eleven of them came home, and one was Auntie Fang\'s son.'],
  [(d, V) => past(V, 'banker') && !past(V, 'families'), 'Pan tried to buy the loans of six hundred families, so he could take their homes. You took the contracts back from his banker, Mr. Lu.'],
  [(d, V) => past(V, 'doctor') && V.ph < 9, 'Your grandmother\'s heart is failing. Dr. Kao is with her, and he says she has until morning.'],
  [(d, V) => past(V, 'ninth'), 'You got nine people out of Pan\'s tower. Pan says somebody your grandmother trusts is selling him the ledger at sunrise.'],
  [(d, V) => (d('bar') || (V.gao || 0) > 1) && V.ph < 4, 'Pan\'s men will attack the building at four in the morning, during the vote.'],
  [(d, V) => (d('netcafe') || (V.gao || 0) > 1) && V.ph < 4, 'The police know about the attack, and they aren\'t going to stop it.'],
  [(d, V) => V.sold, 'You told Inspector Gao about the wharf. The police raided it, and Ah-Kun drowned. He was nineteen.'],
];
/** each mission in one or two sentences: what's wrong, and what you're doing about it */
export const WHY = {
  truck: 'Pan keeps stopping the truck that brings medical supplies to Ren\'an Hospital. Drive it there with Ah-Kun. Forty patients are waiting for it.',
  boat: 'Pan\'s men took an old fisherman\'s boat. Get it back for him.',
  lamp: 'Ah-Kun is taking you to the old fish market, where your mother was killed.',
  wedding: 'A father who owes money to Pan\'s banker is giving him his daughter to pay for it. She wants out. Get her away from the wedding.',
  names: 'The police have a list of nine hundred people your family gave new names to. It\'s in a police helicopter. Steal it before they can read it.',
  padlocks: 'Pan has people locked up on a roof, behind fourteen doors. Help Swallow get them out.',
  laundry: 'Pan sends the people he locks up to Seoul. Your mother mailed something to a dry cleaner there. Find out what.',
  caller: 'A loan company called Mirinae Credit is making people work off their debts in a locked room in Yeongdeungpo. Get Master Yang\'s granddaughter out, and he\'ll talk to you.',
  lathe: 'Master Yang rebuilds guns, and he writes everything down. Go and see what\'s in his order book.',
  cold: 'Mirinae\'s collectors have thirty-one people in a cold store at the fish market. Get them out.',
  bridge: 'Ma Tae-sik, who owns Mirinae, wants to make a deal on Mapo Bridge.',
  lane: 'Pan\'s money comes from a freight company in Shanghai. The man who used to do its books lives in the last house on a lane that\'s being torn down. Go and see him.',
  ferry: 'Luo Jing pilots the ferry that runs all night. She\'ll show you where the trucks go. Don\'t fire a gun here.',
  payroll: 'The payroll is bricked into Mr. Gu\'s wall, and he isn\'t answering. Get to him.',
  minutes: 'Fifty-nine people are locked in a warehouse on Yangshupu Road. You have nine minutes from the first shot until the armed police come.',
  clock: 'Tao Zhenhai, who owns the freight company, wants to sell you a letter. Meet him on the Bund before it gets light.',
  gas: 'Pan had a truck full of propane parked at the night market, with a timer on it. Get it away from there, and find out who parked it.',
  nightboat: 'Pan is shipping people out of the city by boat tonight. Go after it with Swallow.',
  envelopes: 'You\'re going to a boy\'s funeral at the temple with Hai. The man who killed your mother may be there too.',
  banker: 'Pan\'s banker, Mr. Lu, is flying out with the loan contracts of six hundred families. If he gets away, Pan owns their homes. Go after him.',
  lap: 'A lender named Brother Mao is selling people\'s debts to Pan. Beat him in a race, and he gives up a kid\'s loan.',
  families: 'Ruby is burning the loan book, so that six hundred families don\'t owe anybody anything. Hold the building until she\'s done.',
  fare: 'Uncle Lin drove your mother to the fish market the night she died. Drive his taxi there, and he\'ll tell you what he saw.',
  doctor: 'Your grandmother has collapsed. Bring Dr. Kao down from Elephant Mountain before it\'s too late.',
  ninth: 'Pan is holding people on the ninth floor of his office block. Get them out.',
  four: 'Pan\'s men attacked the building early. Your grandmother is on the roof, and there are children on the fourth floor. Get there.',
  stairs: 'Kiki has eleven children hidden on the fourth floor. Clear the way, so she can get them out.',
  river: 'Pan\'s men are running, and Pan is getting away by boat. Stop him.',
  gao: 'Inspector Gao is waiting under the lamp where your mother died. He let it happen, and he wants the ledger.',
};
const FLOOR = ['first', 'second', 'third', 'fourth', 'fifth'];
/** what's going on right now, and what to do about it */
export function now(V, need, cap, on, soon) {
  if (on) return WHY[on];
  if (!V.ph) return V.op ? 'Your grandmother, the head of the family, is waiting for you on the roof. Go up and talk to her.' : 'You\'re meeting Shen at the wharf. He\'s a police officer, and he\'s been undercover in your family for four years.';
  if (V.ph === 1) return `Your grandmother is dying. The family's five captains have eight days to choose who takes over, and she wants it to be you. You need all five votes, one from each floor. ${V.rank ? `You have ${V.rank} so far` : 'You don\'t have any yet'}. ` + (soon ? 'There\'s a bigger job to do first. Somebody will call you in a minute.' : need > 0 && V.rank < 5 ? `To get the captain of the ${FLOOR[V.rank]} floor to talk to you, do favors for ${need} more ${need === 1 ? 'person' : 'people'} there.` : `${cap} runs the ${FLOOR[V.rank]} floor, and is ready to talk to you.`);
  if (V.ph === 2) return soon ? 'You have all five votes. Before you go up to your grandmother, there are people to get out. Mrs. Page will call you in a minute.' : 'You have all five votes. Go up to the roof, and tell your grandmother who betrayed your mother.';
  if (V.ph === 4) return (V.x || 0) >= MISSIONS.length ? 'It\'s over, and you have all three books. Decide what happens to them.' : 'You have the ledger, but Pan\'s men have attacked the building. Get back to your family.';
  if (V.ph === 3) return V.beat ? 'You\'ve caught Uncle Nine on Elephant Mountain, and he has the ledger with him. Talk to him.' : 'It was Uncle Nine. He\'s run off with the ledger, and he\'s waiting on Elephant Mountain to sell it to Pan. Stop him.';
  return 'It\'s over. You decided what happened to the three books.';
}
export function soFar(jobs) {
  const V = jobs.fam, M = MISSIONS[V.x || 0], j = jobs.list?.find(q => q.id === 'x'), d = k => jobs.fam.m[k]?.s === 3, on = l => l.filter(c => c[0](d, V)).map(c => c[1]), f = Math.min(4, V.rank || 0);
  return { you: YOU, want: V.op || V.ph ? WANT : '', now: now(V, Math.max(0, 3 - jobs.done(f)), F.byKey[F.BRANCH[f].cap].n, j && MISSIONS[j.x]?.id, !!M && (V.ph === 1 || V.ph === 2) && (V.rank > M.need?.[0] || V.rank === M.need?.[0] && jobs.done(f) >= M.need[1])), clues: on(CLUES), danger: on(DANGER) };
}
