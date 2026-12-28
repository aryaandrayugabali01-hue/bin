import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_HTML } from '../src/ui.js';

function skipTrivia(text, position) {
  let i = position;
  while (i < text.length) {
    if (/\s/.test(text[i])) { i++; continue; }
    if (text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 2;
      continue;
    }
    break;
  }
  return i;
}
function splitSelectors(header) {
  const parts = [];
  let start = 0, quote = '', paren = 0, bracket = 0;
  for (let i = 0; i < header.length; i++) {
    const ch = header[i];
    if (quote) { if (ch === '\\') { i++; continue; } if (ch === quote) quote = ''; continue; }
    if (ch === "'" || ch === '"') { quote = ch; continue; }
    if (ch === '(') paren++;
    else if (ch === ')') paren--;
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket--;
    else if (ch === ',' && paren === 0 && bracket === 0) {
      parts.push(header.slice(start, i).trim().replace(/\s+/g, ' '));
      start = i + 1;
    }
  }
  parts.push(header.slice(start).trim().replace(/\s+/g, ' '));
  return parts.filter(Boolean).sort();
}
function parseDeclarations(body) {
  const declarations = [];
  let start = 0, quote = '', paren = 0, bracket = 0;
  for (let i = 0; i <= body.length; i++) {
    const ch = body[i];
    if (quote) { if (ch === '\\') { i++; continue; } if (ch === quote) quote = ''; continue; }
    if (ch === "'" || ch === '"') { quote = ch; continue; }
    if (ch === '(') paren++;
    else if (ch === ')') paren--;
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket--;
    if ((ch === ';' || i === body.length) && paren === 0 && bracket === 0) {
      const raw = body.slice(start, i), significant = skipTrivia(raw, 0);
      if (significant < raw.length) {
        const clean = raw.slice(significant).replace(/\/\*[\s\S]*?\*\//g, '').trim();
        const colon = clean.indexOf(':');
        if (colon > 0) {
          const property = clean.slice(0, colon).trim().toLowerCase();
          const rawValue = clean.slice(colon + 1).trim();
          const important = /!important\s*$/i.test(rawValue);
          const value = rawValue.replace(/!important\s*$/i, '').trim().replace(/\s+/g, ' ');
          declarations.push({ property, value, important });
        }
      }
      start = i + 1;
    }
  }
  return declarations;
}
function parseRules(css) {
  const rules = [], contexts = [];
  let position = 0;
  while (position < css.length) {
    position = skipTrivia(css, position);
    if (position >= css.length) break;
    const headerStart = position;
    let quote = '', paren = 0, bracket = 0;
    while (position < css.length) {
      const ch = css[position];
      if (quote) { if (ch === '\\') { position += 2; continue; } if (ch === quote) quote = ''; position++; continue; }
      if (ch === "'" || ch === '"') { quote = ch; position++; continue; }
      if (css.startsWith('/*', position)) { const end = css.indexOf('*/', position + 2); position = end < 0 ? css.length : end + 2; continue; }
      if (ch === '(') paren++;
      else if (ch === ')') paren--;
      else if (ch === '[') bracket++;
      else if (ch === ']') bracket--;
      if (paren === 0 && bracket === 0 && '{;}'.includes(ch)) break;
      position++;
    }
    const header = css.slice(headerStart, position).trim();
    if (position >= css.length) break;
    const token = css[position++];
    if (token === ';') continue;
    if (token === '}') { contexts.pop(); continue; }
    if (token !== '{') continue;
    if (/^@(media|supports|container|layer|keyframes|-webkit-keyframes|document|starting-style)\b/i.test(header)) { contexts.push(header); continue; }
    const bodyStart = position;
    let innerQuote = '', innerParen = 0, nested = 0;
    while (position < css.length) {
      const ch = css[position];
      if (innerQuote) { if (ch === '\\') { position += 2; continue; } if (ch === innerQuote) innerQuote = ''; position++; continue; }
      if (ch === "'" || ch === '"') { innerQuote = ch; position++; continue; }
      if (css.startsWith('/*', position)) { const end = css.indexOf('*/', position + 2); position = end < 0 ? css.length : end + 2; continue; }
      if (ch === '(') innerParen++;
      else if (ch === ')') innerParen--;
      if (ch === '{' && innerParen === 0) { nested++; position++; continue; }
      if (ch === '}' && nested > 0 && innerParen === 0) { nested--; position++; continue; }
      if (ch === '}' && nested === 0 && innerParen === 0) break;
      position++;
    }
    const body = css.slice(bodyStart, position);
    if (position < css.length) position++;
    rules.push({ header, context: contexts.join(' > '), selectors: splitSelectors(header), declarations: parseDeclarations(body) });
  }
  return rules;
}

test('compiled BINER stylesheet contains no exact duplicate declarations in the same selector and media scope', () => {
  const match = APP_HTML.match(/<style\b[^>]*>([\s\S]*?)<\/style>/i);
  assert.ok(match, 'compiled app stylesheet exists');
  const rules = parseRules(match[1]), groups = new Map();
  for (const rule of rules) {
    if (rule.header.startsWith('@')) continue;
    const key = rule.context + '||' + rule.selectors.join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(rule);
  }
  const duplicates = [];
  for (const [key, group] of groups) {
    for (let i = 0; i < group.length; i++) {
      for (const declaration of group[i].declarations) {
        const overwrittenByIdentical = group.slice(i + 1).some(later =>
          later.declarations.some(candidate =>
            candidate.property === declaration.property &&
            candidate.value === declaration.value &&
            (candidate.important || !declaration.important)
          )
        );
        if (overwrittenByIdentical) duplicates.push({ key, declaration });
      }
    }
  }
  assert.deepEqual(duplicates, [], 'duplicate CSS declarations were found');
});
