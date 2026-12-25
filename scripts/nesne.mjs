// Finds objects for story scenes: node scripts/nesne.mjs <word> [word...]   (no word: all names)
import {readFileSync} from 'node:fs';
const all = Object.keys(JSON.parse(readFileSync('public/objects.json', 'utf8'))), words = process.argv.slice(2);
if (!words.length) console.log(all.join(' ')); else for (const w of words) console.log(`${w}: ${all.filter((n) => n.includes(w.toLowerCase())).join(', ') || '-'}`);
