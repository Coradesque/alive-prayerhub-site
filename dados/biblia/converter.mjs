// Converte o VPL da Bíblia Livre (eBible porbr2018) em TSV: livro (1 a 66, ordem canônica), capítulo, versículo, texto.
// Limpeza só de formatação: tira os colchetes das palavras acrescentadas e chaves soltas, troca o acento agudo usado
// como apóstrofo, junta espaços (inclusive o não separável) e tira o espaço antes da pontuação e depois de aspas e
// parênteses de abertura. Versículos sem texto ficam de fora.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [source, target] = process.argv.slice(2);
const lines = readFileSync(source, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.length > 0);
const order = [];
const rows = [];
const clean = (text) => text
  .replace(/[[\]{}]/g, '')
  .replace(/´/g, "'")
  .replace(/\s+/gu, ' ')
  .replace(/ ([,.;:?!)”’])/g, '$1')
  .replace(/([“‘(]) /g, '$1')
  .trim();
for (const line of lines) {
  const [, code, chapter, verse, text] = /^([1-3A-Z]{3}) (\d+):(\d+) (.*)$/.exec(line);
  if (!order.includes(code)) order.push(code);
  const body = clean(text);
  if (!body) { console.log('sem texto:', code, chapter + ':' + verse); continue; }
  if (/[\t\r\n]/.test(body)) throw Error('tabulação ou quebra em ' + line);
  rows.push([order.indexOf(code) + 1, +chapter, +verse, body].join('\t'));
}
if (order.length !== 66) throw Error('livros: ' + order.length);
const output = rows.join('\n') + '\n';
writeFileSync(target, output, 'utf8');
const leftovers = rows.filter((row) => /[[\]{}´]| [,.;:?!)”’]|[“‘(] /.test(row));
console.log('linhas', rows.length, 'bytes', Buffer.byteLength(output), 'md5', createHash('md5').update(output).digest('hex'));
console.log('restos de formatação', leftovers.length, leftovers.slice(0, 5));
console.log('maior texto', Math.max(...rows.map((row) => row.split('\t')[3].length)));
for (const [book, chapter, verse] of [[43, 3, 16], [19, 23, 1], [41, 14, 70], [45, 16, 20], [44, 8, 37], [40, 17, 21], [23, 14, 23], [64, 1, 14]]) {
  console.log(book, chapter + ':' + verse, '=>', rows.find((row) => row.startsWith(`${book}\t${chapter}\t${verse}\t`))?.split('\t')[3]);
}
