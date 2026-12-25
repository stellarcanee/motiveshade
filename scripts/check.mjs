// Stops a broken, unsourced or repetitive episode before anything is rendered.
// node scripts/check.mjs <episode> [--before-voice] [--force]
import {existsSync, readdirSync, readFileSync} from 'node:fs';
const [id, ...flags] = process.argv.slice(2), root = 'public/episodes', force = flags.includes('--force'), early = flags.includes('--before-voice');
const errors = [], repeats = [], warns = [];
const file = (e, f = 'video.json') => `${root}/${e}/${f}`;
if (!id || !existsSync(file(id))) { console.error(`✗ ${file(id)} yok. Bölüm adını kontrol et.`); process.exit(1); }
let ep; try { ep = JSON.parse(readFileSync(file(id), 'utf8')); } catch (e) { console.error(`✗ video.json okunamadı (yazım hatası): ${e.message}`); process.exit(1); }
const src = (f) => readFileSync(f, 'utf8'), test = id.startsWith('ep00');
const icons = [...src('src/icons.tsx').matchAll(/^ {2}(\w+): /gm)].map((m) => m[1]), poses = [...src('src/poses.ts').matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]);
const customs = [...src('src/scenes/index.ts').split('CUSTOM')[1].matchAll(/'([\w-]+)': \w+/g)].map((m) => m[1]), regions = ['front', 'move', 'touch', 'vision', 'hearing', 'speech', 'fear', 'memory', 'sleep', 'cerebellum'];
const TYPES = ['story', 'moti', 'focus', 'compare', 'fact', 'bars', 'chain', 'crowd', 'question', 'brain', 'outro', 'custom'], SETS = ['room', 'night', 'street', 'lab'], BGS = ['teal', 'navy', 'plum', 'sand'];
const PLACES = [...src('src/sets.tsx').split('PLACES')[1].matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]), WHO = [...src('src/Character.tsx').split('LOOKS')[1].matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]), OBJ = new Set(Object.keys(JSON.parse(src('public/objects.json'))));
const DO = ['', 'jump', 'hop', 'shake', 'dance', 'nod', 'no', 'talk', 'run', 'sit', 'lie', 'fall', 'float', 'shrink', 'sneak'], MOVE = ['', 'shake', 'spin', 'float', 'bounce', 'beat', 'swing', 'drop', 'wiggle', 'gone'], FXK = ['burst', 'rain', 'rise', 'orbit', 'waves', 'shock', 'quake'], ENTER = ['cut', 'wipe', 'iris', 'whip', 'zoom', 'blink'];
/** Everything a story scene names must exist, and something must happen in every line. */
const story = (s, e, n, thumb) => {
  const ob = (x) => { if (x && !OBJ.has(x)) e(`nesne yok: "${x}" (node scripts/nesne.mjs <kelime>)`); }, moved = new Set([0]), on = (x, w) => { if (x?.on != null) { if (!(Number.isInteger(x.on) && x.on >= 0 && x.on < n)) e(`${w}: "on" ${x.on}, ama ${n} cümle var.`); else moved.add(x.on); } };
  if (!PLACES.includes(s.set)) e(`bilinmeyen mekân "${s.set}"`);
  const acts = (l, w) => (l ?? []).forEach((a) => { on(a, w); if (a.pose && !poses.includes(a.pose)) e(`bilinmeyen poz "${a.pose}"`); if (a.do && !DO.includes(a.do)) e(`bilinmeyen hareket "${a.do}"`); ob(a.hold); (a.wear ?? []).forEach(ob); });
  for (const c of s.cast ?? []) { if (!WHO.includes(c.who)) e(`bilinmeyen kişi "${c.who}"`); if (typeof c.x !== 'number') e(`${c.who}: "x" eksik.`); (c.wear ?? []).forEach(ob); acts(c.acts, c.who); }
  if (s.shadow && typeof s.shadow === 'object') acts(s.shadow.acts, 'shadow'); else if (s.shadow && !['copy', 'eyes', 'none'].includes(s.shadow)) e(`bilinmeyen gölge "${s.shadow}"`);
  for (const o of s.things ?? []) { ob(o.n); if (typeof o.x !== 'number') e(`${o.n}: "x" eksik.`); on(o.from, o.n); (o.acts ?? []).forEach((a) => { on(a, o.n); ob(a.to); if (a.do && !MOVE.includes(a.do)) e(`${o.n}: bilinmeyen hareket "${a.do}"`); }); }
  const names = [...(s.cast ?? []).map((c) => c.id ?? c.who), ...(s.things ?? []).map((o) => o.id ?? o.n), 'shadow'];
  for (const c of s.tune ?? []) on(c, 'tune');
  for (const c of s.camera ?? []) { on(c, 'camera'); if (c.at != null && !Array.isArray(c.at) && !names.includes(c.at)) e(`kamera "${c.at}" sahnede yok.`); }
  for (const f of s.fx ?? []) { on(f, 'fx'); ob(f.n); if (!FXK.includes(f.kind)) e(`bilinmeyen efekt "${f.kind}"`); }
  for (const b of s.say ?? []) { on(b, 'say'); if (!names.includes(b.who)) e(`konuşan "${b.who}" sahnede yok.`); if (!b.text) e('konuşma balonu boş.'); both(b.text, s.id); }
  if (s.word) { on(s.word, 'word'); both(s.word.text, s.id); }
  if (!thumb) { if (!(s.cast?.length || s.things?.length)) e('sahnede ne kişi ne nesne var.'); for (let i = 1; i < n; i++) if (!moved.has(i)) e(`${i + 1}. cümlede ekranda hiçbir şey değişmiyor. Hareket, nesne, konuşma ya da kamera ekle.`); }
};
const MOODS = ['play', 'think', 'tense', 'warm', 'off'], FX = ['pop', 'tick', 'ding', 'boing', 'down', 'up', 'servo', 'whoosh', 'thud'];
const both = (x, where) => { if (x != null && typeof x === 'object' && !(x.en && x.de)) errors.push(`${where}: ekran yazısının İngilizcesi veya Almancası eksik.`); else if (typeof x === 'string' && /[a-z]{4,}/i.test(x) && !/^[A-Z][a-z]+esis$/.test(x)) warns.push(`${where}: "${x}" iki dilde de aynı görünecek.`); };
const stage = (s) => `${s.set}:${(s.cast ?? []).map((c) => c.who).sort().join('+')}:${(s.things ?? []).map((o) => o.n).sort().join('+')}`;
/** Rules from episode 4 on: one story, drawn everywhere, never the same shape as the episodes before. */
function fresh(T, len) {
  const S = ep.scenes, card = S.filter((s) => !['story', 'custom', 'outro'].includes(s.type)), bad = card.filter((s) => !['bars', 'fact', 'crowd', 'compare', 'brain'].includes(s.type));
  if (bad.length) errors.push(`${bad.map((s) => s.id).join(', ')}: bu hazır sahne türleri artık kullanılmıyor (moti, question, focus, chain). Yerine "story" ya da "custom" yap.`);
  if (card.length > 3) errors.push(`${card.length} hazır kart var, en fazla 3 olabilir. Kalanları olay olarak sahnele.`);
  const seen = {}; S.filter((s) => s.type === 'story').forEach((s) => { const k = stage(s); if (seen[k]) errors.push(`${s.id}: sahne düzeni ${seen[k]} ile aynı. Mekânı, kişileri ya da nesneleri değiştir.`); seen[k] = s.id; });
  const places = new Set(S.filter((s) => s.type === 'story').map((s) => s.set)); if (places.size < 6) errors.push(`Yalnızca ${places.size} farklı mekân var, en az 6 olmalı.`);
  const src2 = [...new Set(S.map((s) => s.source).filter(Boolean))]; if (src2.length > 4) errors.push(`Ekranda ${src2.length} ayrı araştırma var, en fazla 4 olmalı. Hikâyeye hizmet etmeyenleri çıkar.`);
  S.forEach((s, i) => { const p = S[i - 1]; if (p?.source && s.source && p.source !== s.source) errors.push(`${p.id} ve ${s.id}: iki ayrı araştırma art arda. Araya hikâyeden bir olay koy.`); });
  if (new Set(S.map((s) => s.enter ?? 'cut')).size < 3) errors.push('En az 3 farklı geçiş ("enter") kullan.');
  const F = ['want', 'problem', 'stakes', 'turn', 'opening', 'ending', 'shadow'], st = ep.story ?? {}, miss = F.filter((k) => !st[k]); if (miss.length) errors.push(`"story" alanında eksik: ${miss.join(', ')}.`);
  const SH = ['helper', 'trickster', 'wrong', 'rival', 'scared', 'teacher', 'thief', 'late'], EN = ['win', 'fail', 'twist', 'trade', 'open', 'role-swap'], OP = ['action', 'disaster', 'dare', 'lie', 'chase', 'silence', 'wrong-answer'];
  if (st.shadow && !SH.includes(st.shadow)) errors.push(`story.shadow şunlardan biri olmalı: ${SH.join(', ')}.`); if (st.ending && !EN.includes(st.ending)) errors.push(`story.ending şunlardan biri olmalı: ${EN.join(', ')}.`); if (st.opening && !OP.includes(st.opening)) errors.push(`story.opening şunlardan biri olmalı: ${OP.join(', ')}.`);
  if (!ep.thumb?.scene) errors.push('Kapak için "thumb.scene" gerekli: bölümden tek bir komik an.'); else story(ep.thumb.scene, (m) => errors.push(`kapak: ${m}`), 1, true);
  const past = readdirSync(root).filter((d) => d !== id && !d.startsWith('ep00') && existsSync(file(d))).map((d) => JSON.parse(readFileSync(file(d), 'utf8'))).filter((o) => o.episode < ep.episode).sort((a, b) => b.episode - a.episode).slice(0, 3);
  for (const o of past) { for (const k of ['shadow', 'ending', 'opening']) if (o.story?.[k] && o.story[k] === st[k]) errors.push(`story.${k} "${st[k]}" ${o.id} ile aynı. Son 3 bölümden farklı olmalı.`); if (o.thumb?.scene && ep.thumb?.scene && stage(o.thumb.scene) === stage(ep.thumb.scene)) errors.push(`Kapak düzeni ${o.id} ile aynı.`); }
}
const ids = ep.scenes.map((s) => s.id);
if (ep.id !== id) errors.push(`"id" (${ep.id}) klasör adıyla aynı olmalı.`);
if (new Set(ids).size !== ids.length) errors.push('Aynı sahne adı iki kez kullanılmış.');
both(ep.title, 'title');
for (const s of ep.scenes) {
  const e = (m) => errors.push(`${s.id}: ${m}`), n = s.lines?.length ?? 0, on = (x, w) => { if (x != null && !(Number.isInteger(x) && x >= 0 && x < n)) e(`${w}: "on" ${x}, ama yalnızca ${n} cümle var (0'dan başlar).`); };
  if (!TYPES.includes(s.type)) { e(`bilinmeyen sahne türü "${s.type}"`); continue; }
  if (!n) { e('cümle yok.'); continue; }
  s.lines.forEach((l, i) => {
    if (!l.en || !l.de) e(`${i + 1}. cümlenin İngilizcesi veya Almancası eksik.`);
    if (!l.tr) e(`${i + 1}. cümlenin Türkçesi eksik (Sirac'ın onayı için).`);
    if (/\d/.test(`${l.en}${l.de}`)) e(`${i + 1}. cümlede rakam var. Seslendirme için sayıları yazıyla yaz.`);
    if ((l.en?.length ?? 0) > 170) e(`${i + 1}. cümle çok uzun, böl.`);
    if (l.en && l.de && l.de.length > l.en.length * 1.35 + 12) warns.push(`${s.id}: ${i + 1}. Almanca cümle uzun, kısaltmak iyi olur.`);
    if (s.type === 'custom' && typeof l.at !== 'number') e(`${i + 1}. cümlede "at" eksik.`);
  });
  if (s.type === 'custom' && (!customs.includes(s.component) || !(s.seconds > 0))) e(`çizilmiş sahne "${s.component}" yok ya da "seconds" eksik.`);
  if (s.bg && !BGS.includes(s.bg)) e(`bilinmeyen renk "${s.bg}"`);
  if (s.enter && !ENTER.includes(s.enter)) e(`bilinmeyen geçiş "${s.enter}"`);
  if (s.type === 'story') story(s, e, n);
  else if (s.set && !SETS.includes(s.set)) e(`bilinmeyen mekân "${s.set}"`);
  if (s.music && !MOODS.includes(s.music)) e(`bilinmeyen müzik "${s.music}"`);
  for (const c of s.sfx ?? []) { if (!FX.includes(c.s)) e(`bilinmeyen efekt "${c.s}"`); on(c.on, 'sfx'); }
  for (const a of s.acts ?? []) { if (!poses.includes(a.pose)) e(`bilinmeyen poz "${a.pose}"`); on(a.on, 'acts'); }
  if (s.pose && !poses.includes(s.pose)) e(`bilinmeyen poz "${s.pose}"`);
  for (const i of [...(s.items ?? []), ...(s.show ?? [])]) { if (!icons.includes(i.icon)) e(`bilinmeyen ikon "${i.icon}"`); on(i.on, 'items/show'); both(i.name ?? i.label, s.id); both(i.sub, s.id); both(i.markText, s.id); }
  for (const i of [...(s.icons ?? []), s.highlight].filter(Boolean)) if (!icons.includes(i)) e(`bilinmeyen ikon "${i}"`);
  for (const k of ['title', 'label', 'text', 'kicker', 'suffix', 'prefix', 'unit']) both(s[k], `${s.id}.${k}`);
  if (s.type === 'focus' && ![6, 8].includes(s.icons?.length)) e('focus için 6 ya da 8 ikon gerekir.');
  if (s.type === 'compare' && s.items?.length !== 2) e('compare için 2 öğe gerekir.');
  if (['bars', 'chain'].includes(s.type) && !(s.items?.length >= 2 && s.items.length <= 4)) e('2 ile 4 arası öğe gerekir.');
  if (s.type === 'brain' && !regions.includes(s.region)) e(`bilinmeyen beyin bölgesi "${s.region}"`);
  if (['fact', 'bars', 'crowd'].includes(s.type) && !s.source) e('sayı gösteren sahnede "source" zorunlu.');
}
for (const sh of ep.shorts ?? []) for (const x of sh.scenes) if (!ids.includes(x)) errors.push(`Short ${sh.id}: "${x}" sahnesi yok.`);
if (!test) {
  // length is estimated like in build.py until the voice exists; ms01 was the short pilot
  // with the voice made, length only warns: build.py closes a small gap itself, and nobody can rewrite at that point
  const spoken = existsSync(`${root}/${id}/timing.json`), lenErr = spoken ? warns : errors;
  const est = (t, c) => (t ?? '').length / c + 0.25, talk = (l) => Math.max(est(l.en, 14), est(l.de, 14.5) / 1.2);
  const len = (s) => { const d = (s.lines ?? []).map(talk); return s.type === 'custom' ? s.lines.reduce((r, l, i) => r + Math.max((s.lines[i + 1]?.at ?? s.seconds) - l.at, d[i] + 0.12), s.lines[0]?.at ?? 0) : 0.35 + d.reduce((a, b) => a + b + 0.28, 0) - 0.28 + (s.tail ?? 0.6); };
  const sum = (l) => l.reduce((a, id2) => a + len(ep.scenes.find((s) => s.id === id2) ?? {lines: [], type: ''}), 0), dk = (x) => `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, '0')}`;
  if (ep.long !== false && ep.episode > 1) {
    const T = sum(ids), nc = ep.scenes.filter((s) => s.type === 'custom').length;
    if (T < (spoken ? 480 : 500)) lenErr.push(`Uzun video tahminen ${dk(T)}. Seste kısalma payıyla en az 8:20 olmalı.`); else if (T > 660) warns.push(`Uzun video tahminen ${dk(T)}, hedef 8:20 ile 10:00.`);
    if (nc < (ep.episode > 3 ? 3 : 4)) errors.push(`Bölüme özel kodla çizilmiş (custom) ${nc} sahne var, en az ${ep.episode > 3 ? 3 : 4} olmalı.`);
    if (ep.episode > 3) fresh(T, len);
    if (!((ep.shorts ?? []).length >= 2 && ep.shorts.length <= 3)) errors.push('Uzun videodan 2 ya da 3 Short çıkmalı.');
    (ep.shorts ?? []).forEach((a, i) => ep.shorts.slice(i + 1).forEach((b) => { const o = a.scenes.filter((x) => b.scenes.includes(x)).length; if (o > 1) errors.push(`Short ${a.id} ve ${b.id} ${o} sahneyi paylaşıyor, en fazla 1 olabilir.`); }));
  }
  if (ep.episode > 1) for (const sh of ep.shorts ?? []) { const x = sum(sh.scenes); if (x < 25 || x > 80) lenErr.push(`Short ${sh.id} tahminen ${Math.round(x)} sn, 30 ile 75 arası olmalı.`); }
  if (ep.episode > 4) {   // everything the owner needs for uploading
    const y = ep.youtube ?? {}, ch = y.chapters ?? [];
    if (ch.length < 4 || ch[0]?.scene !== ids[0]) errors.push('"youtube.chapters" gerekli: 4 ile 9 bölüm başlığı, ilki ilk sahnede.'); ch.forEach((c) => { if (!ids.includes(c.scene)) errors.push(`chapters: "${c.scene}" sahnesi yok.`); both(c.title, 'chapters'); });
    if (!y.comment?.en || !y.comment?.de) errors.push('"youtube.comment" (sabitlenecek yorum, en + de) eksik.');
    for (const sh of ep.shorts ?? []) { if (!sh.description?.en || !sh.description?.de) errors.push(`Short ${sh.id}: "description" (en + de) eksik.`); if (!sh.thumb?.scene || !sh.thumb?.text || !sh.scenes.includes(sh.thumb.scene)) errors.push(`Short ${sh.id}: "thumb" {scene, at, text} eksik ya da sahne bu Short'ta yok.`); }
    for (const [n, t] of [['Video', ep.title], ...(ep.shorts ?? []).map((s) => [`Short ${s.id}`, s.title])]) for (const l of ['en', 'de']) if ((t?.[l] ?? '').length > 70) warns.push(`${n} başlığı (${l}) ${t[l].length} karakter, telefonda kesilir.`);
  }
  if (!existsSync(file(id, 'sources.md'))) errors.push('sources.md yok. Kaynaksız bölüm yayınlanmaz.');
  if (!ep.thumb?.text) errors.push('"thumb" (kapak) eksik.'); if (!ep.youtube?.description?.de) errors.push('"youtube" açıklaması (en + de) eksik.');
  const sig = (s) => s.type === 'story' ? stage(s) : s.type === 'custom' ? s.component : s.type === 'moti' ? `moti-${s.set ?? 'room'}` : s.type;
  ep.scenes.forEach((s, i) => { if (i && s.type !== 'custom' && sig(s) === sig(ep.scenes[i - 1])) repeats.push(`${ep.scenes[i - 1].id} ve ${s.id} art arda aynı sahne türü (${sig(s)}).`); });
  if (ep.scenes.length > 9) { const c = {}; ep.scenes.forEach((s) => (c[sig(s)] = (c[sig(s)] ?? 0) + 1)); for (const [k, v] of Object.entries(c)) if (v / ep.scenes.length > 0.25) repeats.push(`Sahnelerin %${Math.round((v / ep.scenes.length) * 100)}'i aynı türde (${k}). En fazla %25.`); }
  if (!ep.scenes.some((s) => s.type === 'custom')) warns.push('Bu bölüme özel çizilmiş sahne yok. En az bir tane olması bölümü ayırt eder.');
  const grams = (e) => { const w = e.scenes.flatMap((s) => s.lines.map((l) => l.en)).join(' ').toLowerCase().replace(/[^\p{L}\s]/gu, '').split(/\s+/); return new Set(w.slice(4).map((_, i) => w.slice(i, i + 5).join(' '))); };
  const mine = grams(ep), seq = ep.scenes.map(sig).join('>');
  for (const d of readdirSync(root)) {
    if (d === id || d.startsWith('ep00') || !existsSync(file(d))) continue;
    const o = JSON.parse(readFileSync(file(d), 'utf8')), g = grams(o), sh = [...mine].filter((x) => g.has(x)).length / Math.max(1, mine.size);
    if (sh > 0.1) repeats.push(`Metnin %${Math.round(sh * 100)}'i ${d} ile aynı.`);
    if (o.scenes.map(sig).join('>') === seq) repeats.push(`Sahne sırası ${d} ile birebir aynı.`);
    if (o.title?.en === ep.title?.en) repeats.push(`Başlık ${d} ile aynı.`);
  }
}
if (existsSync(file(id, 'timing.json'))) {
  const t = JSON.parse(readFileSync(file(id, 'timing.json'), 'utf8')).scenes, want = ep.scenes.flatMap((s) => s.lines.map((_, i) => `${s.id}-${i + 1}`));
  const bad = want.filter((x) => !t[x]); if (bad.length || Object.keys(t).length !== want.length) errors.push(`Ses dosyası bu metne ait değil (${bad.slice(0, 5).join(', ') || 'cümle sayısı farklı'}). Kaggle'ı yeniden çalıştır.`);
  for (const f of ['narration.mp3', 'narration-de.mp3']) if (!existsSync(file(id, f))) errors.push(`${f} eksik.`);
} else if (!early && !test) errors.push('Ses henüz yok. Önce Kaggle defterini çalıştır, çıkan dosyaları bu klasöre yükle.');
warns.forEach((w) => console.log(`! ${w}`)); repeats.forEach((r) => console.log(`${force ? '!' : '✗'} TEKRAR: ${r}`)); errors.forEach((e) => console.log(`✗ HATA: ${e}`));
if (errors.length || (repeats.length && !force)) { console.log('\nDurduruldu. Bu listeyi Claude\'a gönder.'); process.exit(1); }
console.log(`✓ ${id}: ${ids.length} sahne, ${ep.scenes.reduce((a, s) => a + s.lines.length, 0)} cümle, ${(ep.shorts ?? []).length} Short.`);
