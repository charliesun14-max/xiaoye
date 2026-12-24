// Which city this page is. One city per page load: going to another one saves, writes S.city, and loads the page again.
import { wanted } from './keep.js';
export const CITIES = { taipei: { n: 'Taipei', zh: '台北' }, seoul: { n: 'Seoul', zh: '서울' }, shanghai: { n: 'Shanghai', zh: '上海' } };
export const CITY = (() => { try { const q = globalThis.location && new URLSearchParams(globalThis.location.search).get('city'), s = q || globalThis.location && wanted(); return CITIES[s] ? s : 'taipei'; } catch { return 'taipei'; } })();
/** prices are kept in NT$ all through the code. This is what they come to where you are */
const RATE = { taipei: n => 'NT$' + Math.round(n).toLocaleString('en-US'), seoul: n => (Math.round(n * 44 / 500) * 500).toLocaleString('en-US') + ' won', shanghai: n => Math.round(n * .225).toLocaleString('en-US') + ' yuan' };
export const price = n => RATE[CITY](n);
