// Does anybody store a value under the name of one of a class's own methods? That hides the method, and the game stops the next time it is called.
// Run: node tools/clash.cjs
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../game/js'), src = Object.fromEntries(fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));
const KIND = { Foot: ['foot.js', /\b(?:f|foot|this\.foot|walk\.foot|W\.foot|w)\.(\w+) = (?!=)/g], Drive: ['drive.js', /\bdrive\.(\w+) = (?!=)/g], Walk: ['walk.js', /\bwalk\.(\w+) = (?!=)/g], Quests: ['quests.js', /\bquests\.(\w+) = (?!=)/g] };
// these three wrap the old one on purpose: they keep it with bind() first
const FINE = ['quests.js action', 'jobs.js did', 'jobs.js nameAt']; let bad = 0; const methods = s => new Set([...s.matchAll(/^  (?:static |async |get |set )?(\w+)\([^)\n]*\) \{/gm)].map(m => m[1]).filter(n => !['if', 'for', 'while', 'switch', 'constructor'].includes(n)));
for (const [f, s] of Object.entries(src)) { const M = methods(s), n = (s.match(/^(?:export )?class /gm) || []).length; if (n === 1) for (const m of s.matchAll(/\bthis\.(\w+) (?:=|\?\?=|\|\|=) (?!=)/g)) if (M.has(m[1])) { bad++; console.log(`${f}: this.${m[1]} is a method and is written over`); } }
for (const [k, [file, re]] of Object.entries(KIND)) { const M = methods(src[file]); for (const [f, s] of Object.entries(src)) if (f !== file) for (const m of s.matchAll(re)) if (M.has(m[1]) && !FINE.includes(`${f} ${m[1]}`)) { bad++; console.log(`${f}: ${m[0]}... hides ${k}.${m[1]}()`); } }
console.log(bad ? bad + ' clashes' : 'no clashes'); process.exit(bad ? 1 : 0);
