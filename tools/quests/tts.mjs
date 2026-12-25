// The talker without a thread: import { ready, talk } from './tts.mjs'
globalThis.self ??= globalThis; self.location ??= { href: 'file:///' }; const T = await import('../../game/js/talker.js'); await T.open(); await T.more(); export const { talk, base, SR } = T;
