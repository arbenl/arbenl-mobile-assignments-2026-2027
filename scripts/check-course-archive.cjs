const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const scores = new Map();
let id;
for (const line of read('CLOUD_TOPICS_2026.md').split('\n')) {
  const topic = line.match(/^ *(\d+)\. /);
  if (topic) id = Number(topic[1]);
  const score = line.match(/^\s*- Score: (\d+)\/30/);
  if (score) scores.set(id, Number(score[1]));
}
for (const [, number, points] of read('EVALUATIONS_2026.md').matchAll(/^ *(\d+)\. .*? — Score: (\d+)\/30 — Status: Reviewed/gm)) {
  if (scores.has(Number(number)) && scores.get(Number(number)) !== Number(points)) {
    console.error('::warning::Check conflicting records for Cloud topic ' + number);
  }
}
