// Build the archive from titles only. Never copy the working registers to Pages.
const fs = require('node:fs');
const path = require('node:path');
const source = path.resolve(__dirname, '..');
const out = path.resolve(process.argv[2] || '.');
if (!process.argv[2] || fs.realpathSync(out) === fs.realpathSync(source)) throw Error('Use a separate Pages checkout');
const write = (file, text) => fs.writeFileSync(path.join(out, file), text);
const read = file => fs.readFileSync(path.join(source, file), 'utf8');
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const page = (title, body) => `<!doctype html>
<html lang="sq"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · AAB</title>
<style>body{max-width:52rem;margin:auto;padding:2rem 6%;font:1.1rem/1.6 system-ui;color:#132747;background:#f7fafc}a{color:#11548d}nav{display:flex;gap:1rem;flex-wrap:wrap}li{padding:.75rem;border-bottom:1px solid #cbd7e5;overflow-wrap:anywhere}h1{line-height:1.2}</style>
<nav><a href="index.html">Lëndët</a><a href="index.html#archive">Arkivi</a></nav>
<main><p>AAB · Arkiv mësimor</p><h1>${title}</h1>${body}</main></html>\n`;
for (const [file, url, name] of [
  ['CLOUD_TOPICS_2026.md','mcc-2026.html','Cloud &amp; MCC · 2026'],
  ['TOPICS.md','mobile-2025.html','Mobile · 2025'],
]) {
  const rows = [...read(file).matchAll(/^ *(\d+)\.\s+(.+?) — \((?:Available|Taken by )/gm)];
  if (rows.length !== 60 || rows.some((r,i) => Number(r[1]) !== i+1 || /@|Taken by|Score:/i.test(r[2]))) {
    throw Error('Check archive format in ' + file);
  }
  write(file, rows.map(r => r[1]+'. '+r[2]).join('\n')+'\n');
  const extra = url === 'mcc-2026.html' ? '<nav><a href="syllabus-mcc-2026.html">Syllabusi</a><a href="udhezime-mcc-2026.html">Udhëzime</a><a href="instructions-mcc-2026.html">Instructions</a><a href="poc-solutions/topic-01-cloud-task-collaboration/">Demo</a></nav>' : '';
  write(url, page(name, extra+'<ol>'+rows.map(r => '<li>'+escape(r[2])+'</li>').join('\n')+'</ol>'));
}
const notice = 'Për rezultatet individuale të viteve të kaluara kontakto profesorin përmes emailit institucional.';
for (const file of ['student-tracker.html','submissions-2026.html','evaluations-2026.html']) {
  write(file, page('Rezultatet individuale', '<p>'+notice+'</p>'));
}
for (const file of ['README.md','SUBMISSIONS_2026.md','EVALUATIONS_2026.md']) write(file, notice+'\n');
write('pending-reservations-2026.json','[]\n');
for (const file of ['instructions-mcc-2026.html','udhezime-mcc-2026.html','syllabus-mcc-2026.html']) {
  const label = file.startsWith('instructions') ? 'Archive · For reference only' : 'Arkiv · Vetëm për lexim';
  write(file, read(file).replace(/<body[^>]*>/i, tag => tag+'<p style="padding:1rem;text-align:center;background:#fff;color:#17345d"><a href="index.html#archive">'+label+'</a></p>'));
}
write('index.html', read('index.html'));
