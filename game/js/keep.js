// The night you're saving, and going from one city to another. A page is one city, so going somewhere else saves, says where, and loads the page again.
// If the browser won't let the page save anything, the tab's own name carries it across that one reload.
const KEY = 'xiaoye-1', TAG = 'xy:';
const named = () => { try { const n = globalThis.name || ''; return n.startsWith?.(TAG) ? JSON.parse(n.slice(TAG.length)) || {} : {}; } catch { return {}; } };
let bare = false, mem = null;
export const load = () => { if (bare) return mem; try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { bare = true; return mem = named(); } };
export const store = o => { const v = { ...load(), ...o }; if (!bare) try { localStorage.setItem(KEY, JSON.stringify(v)); return; } catch { bare = true; } mem = v; try { globalThis.name = TAG + JSON.stringify(v); } catch { /* it lasts as long as the page does */ } };
/** which city was asked for. Nobody asking means the one the story has got to, so carrying on needs no second wait */
export const wanted = () => { const v = load(), f = v.fam; if (!v.go) try { const l = JSON.parse(localStorage.getItem('xiaoye-live')); if (l?.play && l.city && Date.now() - l.t < 9e5) return l.city; /* the page went away while you were there: lean.js */ } catch { /* nothing kept */ } return v.go || !(f && (f.ph > 0 || f.op)) ? v.city : f.city || 'taipei'; };
/** go: 'free' to drive about there, 'story' to carry on from the save, 'new' to start again from the beginning */
export function travel(city, go) { store({ city, go }); try { const u = new URL(location.href); if (u.searchParams.has('city')) { u.searchParams.set('city', city); location.replace(u); return; } } catch { /* then the page as it is */ } location.reload(); }
