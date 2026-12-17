// Проверка банка вопросов: node tests/test_schema.js (запускать из корня проекта)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const file = path.join(__dirname, '..', 'questions.js');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(file, 'utf8'), ctx);
const Q = ctx.window.SBER_QUESTIONS;

function fail(msg) { console.error('❌ ' + msg); process.exit(1); }

if (!Array.isArray(Q)) fail('window.SBER_QUESTIONS — не массив');
if (Q.length !== 100) fail('ожидалось 100 вопросов, найдено ' + Q.length);

const TOPICS = ['bank', 'analytics', 'sql', 'python'];
const counts = {};
const seenIds = new Set();
const seenQ = new Set();
const correctDist = [0, 0, 0, 0];

Q.forEach((q, idx) => {
  const where = 'вопрос #' + (idx + 1);
  if (!Number.isInteger(q.id)) fail(where + ': id не целое число');
  if (seenIds.has(q.id)) fail(where + ': id ' + q.id + ' повторяется');
  seenIds.add(q.id);
  if (!TOPICS.includes(q.topic)) fail(where + ': неизвестная тема ' + q.topic);
  counts[q.topic] = (counts[q.topic] || 0) + 1;
  if (typeof q.q !== 'string' || q.q.trim().length < 10) fail(where + ': текст вопроса пустой');
  const key = q.q.trim().toLowerCase();
  if (seenQ.has(key)) fail(where + ': дубликат вопроса «' + q.q + '»');
  seenQ.add(key);
  if (!Array.isArray(q.options) || q.options.length !== 4) fail(where + ': нужно 4 варианта ответа');
  q.options.forEach((o, oi) => {
    if (typeof o !== 'string' || !o.trim()) fail(where + ': пустой вариант #' + oi);
  });
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) fail(where + ': correct вне 0..3');
  correctDist[q.correct]++;
  if (typeof q.expl !== 'string' || q.expl.trim().length < 10) fail(where + ': разбор пустой');
});

TOPICS.forEach((t) => {
  if ((counts[t] || 0) !== 25) fail('тема ' + t + ': ожидалось 25 вопросов, найдено ' + (counts[t] || 0));
});

correctDist.forEach((n, i) => {
  if (n < 10 || n > 40) fail('правильный ответ слишком часто на позиции ' + i + ' (' + n + ' раз)');
});

console.log('✅ OK: ' + Q.length + ' вопросов');
console.log('По темам: ' + JSON.stringify(counts));
console.log('Правильные ответы по позициям: ' + correctDist.join(', '));
