'use strict';

// A deliberately small, dependency-free Markdown dialect for the bundled documents.
// Raw HTML is always text. Hooks return trusted build-time HTML, never user input.
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function plainText(value) {
  const escaped = [];
  return String(value).replace(/\\([\\`*_[\]{}()#+.!|>-])/g, (_, character) => '\u0000' + (escaped.push(character) - 1) + '\u0000')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_~]/g, '')
    .replace(/\u0000(\d+)\u0000/g, (_, index) => escaped[Number(index)]);
}

function slugify(value) {
  return plainText(value).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'oddil';
}

function tableCells(line) {
  const cells = [];
  let current = '', codeFence = 0;
  const input = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  for (let index = 0; index < input.length; index++) {
    const character = input[index];
    if (character === '\\' && index + 1 < input.length) { current += character + input[++index]; continue; }
    if (character === '`') {
      const count = input.slice(index).match(/^`+/)[0].length;
      if (!codeFence) codeFence = count;
      else if (codeFence === count) codeFence = 0;
      current += '`'.repeat(count); index += count - 1; continue;
    }
    if (character === '|' && !codeFence) { cells.push(current.trim()); current = ''; }
    else current += character;
  }
  cells.push(current.trim());
  return cells;
}

const fencePattern = /^ {0,3}(`{3,}|~{3,})\s*([^\s]*)[^\n]*$/;
const headingPattern = /^ {0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/;
const rulePattern = /^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;
const itemPattern = /^(\s*)([-+*]|\d+[.)])\s+(.+)$/;

function parseMarkdown(source) {
  const lines = String(source).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [], ids = new Set();
  const isTable = index => index + 1 < lines.length && lines[index].includes('|') && tableCells(lines[index + 1]).every(cell => /^:?-{3,}:?$/.test(cell)) && tableCells(lines[index]).length === tableCells(lines[index + 1]).length;
  const startsBlock = index => fencePattern.test(lines[index]) || headingPattern.test(lines[index]) || rulePattern.test(lines[index]) || /^ {0,3}>/.test(lines[index]) || itemPattern.test(lines[index]) || isTable(index);
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index++; continue; }
    const fence = line.match(fencePattern);
    if (fence) {
      const text = [], close = new RegExp('^ {0,3}' + fence[1][0] + '{' + fence[1].length + ',}\\s*$');
      index++;
      while (index < lines.length && !close.test(lines[index])) text.push(lines[index++]);
      if (index < lines.length) index++;
      // split() adds a phantom final empty line at EOF; it is not part of an unclosed fence.
      else if (text.at(-1) === '' && String(source).endsWith('\n')) text.pop();
      blocks.push({ type: 'code', language: fence[2] || '', text: text.join('\n') });
      continue;
    }
    const heading = line.match(headingPattern);
    if (heading) {
      const base = slugify(heading[2]);
      let id = base, suffix = 2;
      while (ids.has(id)) id = base + '-' + suffix++;
      ids.add(id);
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2], id }); index++; continue;
    }
    if (rulePattern.test(line)) { blocks.push({ type: 'hr' }); index++; continue; }
    if (isTable(index)) {
      const headers = tableCells(line);
      const align = tableCells(lines[index + 1]).map(cell => cell.startsWith(':') && cell.endsWith(':') ? 'center' : cell.endsWith(':') ? 'right' : cell.startsWith(':') ? 'left' : '');
      const rows = [];
      index += 2;
      while (index < lines.length && lines[index].trim() && lines[index].includes('|')) rows.push(tableCells(lines[index++]));
      blocks.push({ type: 'table', headers, align, rows }); continue;
    }
    if (/^ {0,3}>/.test(line)) {
      const text = [];
      while (index < lines.length && /^ {0,3}>/.test(lines[index])) text.push(lines[index++].replace(/^ {0,3}> ?/, ''));
      blocks.push({ type: 'blockquote', text: text.join('\n') }); continue;
    }
    const item = line.match(itemPattern);
    if (item) {
      const ordered = /^\d/.test(item[2]), indent = item[1].length, items = [];
      while (index < lines.length) {
        const next = lines[index].match(itemPattern);
        if (!next || next[1].length !== indent || /^\d/.test(next[2]) !== ordered) break;
        const text = [next[3]]; index++;
        while (index < lines.length) {
          if (!lines[index].trim()) {
            if (index + 1 < lines.length && /^\s+\S/.test(lines[index + 1])) { text.push(''); index++; continue; }
            break;
          }
          if (/^\s+/.test(lines[index]) && lines[index].match(/^\s*/)[0].length > indent) { text.push(lines[index++].trim()); continue; }
          break;
        }
        items.push(text.join('\n'));
        while (index < lines.length && !lines[index].trim()) index++;
      }
      blocks.push({ type: 'list', ordered, items }); continue;
    }
    const text = [line]; index++;
    while (index < lines.length && lines[index].trim() && !startsBlock(index)) text.push(lines[index++]);
    blocks.push({ type: 'paragraph', text: text.join('\n') });
  }
  return blocks;
}

function safeUrl(value) {
  const url = String(value).trim();
  const compact = url.replace(/[\u0000-\u0020\u007f]/g, '');
  const scheme = compact.match(/^([a-z][a-z\d+.-]*):/i);
  return scheme && !/^(https?|mailto|tel|file)$/i.test(scheme[1]) ? null : url;
}

// Scan source tokens before generating tags so emphasis never touches HTML attributes.
function renderInline(source, options, depth = 0, allowLinks = true) {
  const input = String(source);
  function urlAttributes(url, image) {
    const initial = safeUrl(url);
    if (initial === null) return null;
    const rewritten = safeUrl(options.rewriteUrl ? options.rewriteUrl(initial) : initial);
    if (rewritten === null) return null;
    return (image ? 'src' : 'href') + '="' + escapeHtml(rewritten) + '"' + (!image && /^(?:https?:)?\/\//i.test(rewritten) ? ' rel="noopener noreferrer"' : '');
  }
  function scan(start, stop, nesting) {
    let html = '', index = start;
    while (index < input.length) {
      if (stop && input.startsWith(stop, index)) return { html, index: index + stop.length, closed: true };
      const char = input[index];
      if (char === '\\' && /[\\`*_[\]{}()#+.!|>~-]/.test(input[index + 1] || '')) { html += escapeHtml(input[index + 1]); index += 2; continue; }
      if (char === '`') {
        const marker = input.slice(index).match(/^`+/)[0];
        let end = input.indexOf(marker, index + marker.length);
        while (end >= 0 && (input[end - 1] === '`' || input[end + marker.length] === '`')) end = input.indexOf(marker, end + marker.length);
        if (end >= 0) {
          let text = input.slice(index + marker.length, end).replace(/\n/g, ' ');
          if (/^ .+ $/.test(text) && /\S/.test(text)) text = text.slice(1, -1);
          html += '<code>' + escapeHtml(text) + '</code>'; index = end + marker.length; continue;
        }
      }
      if (allowLinks && (char === '[' || char === '!' && input[index + 1] === '[')) {
        const image = char === '!', labelStart = index + (image ? 2 : 1);
        let cursor = labelStart, brackets = 1;
        for (; cursor < input.length && brackets; cursor++) {
          if (input[cursor] === '\\') { cursor++; continue; }
          if (input[cursor] === '[') brackets++;
          if (input[cursor] === ']') brackets--;
        }
        const labelEnd = cursor - 1;
        if (!brackets && input[cursor] === '(') {
          const targetStart = ++cursor;
          let parens = 1;
          for (; cursor < input.length && parens; cursor++) {
            if (input[cursor] === '\\') { cursor++; continue; }
            if (input[cursor] === '(') parens++;
            if (input[cursor] === ')') parens--;
          }
          if (!parens) {
            const label = input.slice(labelStart, labelEnd);
            const rawTarget = input.slice(targetStart, cursor - 1).trim();
            const target = rawTarget.replace(/\s+["'][\s\S]*["']$/, '').replace(/^<([\s\S]*)>$/, '$1').replace(/\\([()\\])/g, '$1');
            const attributes = urlAttributes(target, image);
            html += attributes === null ? escapeHtml(plainText(label)) : image ? '<img ' + attributes + ' alt="' + escapeHtml(plainText(label)) + '" loading="lazy">' : '<a ' + attributes + '>' + renderInline(label, options, nesting + 1, false) + '</a>';
            index = cursor; continue;
          }
        }
      }
      if (allowLinks && char === '<') {
        const autolink = input.slice(index).match(/^<((?:https?:\/\/|mailto:)[^<>\s]+|[^<>\s@]+@[^<>\s@]+\.[^<>\s@]+)>/i);
        if (autolink) {
          const target = /^(?:https?:|mailto:)/i.test(autolink[1]) ? autolink[1] : 'mailto:' + autolink[1];
          const attributes = urlAttributes(target, false);
          html += attributes === null ? escapeHtml(autolink[1]) : '<a ' + attributes + '>' + escapeHtml(autolink[1].replace(/^mailto:/i, '')) + '</a>';
          index += autolink[0].length; continue;
        }
      }
      if ((char === '*' || char === '_') && nesting < 24 && !(char === '_' && /[\p{L}\p{N}]/u.test(input[index - 1] || '') && /[\p{L}\p{N}]/u.test(input[index + 1] || ''))) {
        const marker = input.startsWith(char + char, index) ? char + char : char;
        if (input[index + marker.length] && !/\s/.test(input[index + marker.length])) {
          const inner = scan(index + marker.length, marker, nesting + 1);
          if (inner.closed) {
            const tag = marker.length === 2 ? 'strong' : 'em';
            html += '<' + tag + '>' + inner.html + '</' + tag + '>'; index = inner.index; continue;
          }
        }
      }
      html += escapeHtml(char); index++;
    }
    return { html, index, closed: false };
  }
  return scan(0, null, depth).html;
}

function renderMarkdown(sourceOrBlocks, options = {}) {
  const blocks = Array.isArray(sourceOrBlocks) ? sourceOrBlocks : parseMarkdown(sourceOrBlocks);
  const toc = blocks.filter(block => block.type === 'heading').map(({ level, text, id }) => ({ level, text: plainText(text), id }));
  const title = toc[0]?.text || '';
  const inline = text => renderInline(text, options);
  let omitted = false;
  const html = blocks.map((block, index) => {
    let rendered = '';
    switch (block.type) {
      case 'heading':
        if (options.omitFirstHeading && !omitted) omitted = true;
        else rendered = '<h' + block.level + ' id="' + escapeHtml(block.id) + '">' + inline(block.text) + '</h' + block.level + '>';
        break;
      case 'paragraph': rendered = '<p>' + inline(block.text) + '</p>'; break;
      case 'code': {
        const custom = options.renderCode?.(block);
        rendered = custom === undefined ? '<pre><code' + (block.language ? ' class="language-' + escapeHtml(block.language) + '"' : '') + '>' + escapeHtml(block.text) + '</code></pre>' : custom;
        break;
      }
      case 'table': {
        const cell = (text, index, tag) => '<' + tag + (block.align[index] ? ' style="text-align:' + ({ left: 'left', right: 'right', center: 'center' }[block.align[index]] || 'left') + '"' : '') + '>' + inline(text) + '</' + tag + '>';
        rendered = '<div class="table-scroll" tabindex="0" role="region" aria-label="Tabulka"><table><thead><tr>' + block.headers.map((text, index) => cell(text, index, 'th')).join('') + '</tr></thead><tbody>' + block.rows.map(row => '<tr>' + row.map((text, index) => cell(text, index, 'td')).join('') + '</tr>').join('') + '</tbody></table></div>';
        break;
      }
      case 'list': { const tag = block.ordered ? 'ol' : 'ul'; rendered = '<' + tag + '>' + block.items.map(item => '<li>' + inline(item) + '</li>').join('') + '</' + tag + '>'; break; }
      case 'blockquote': rendered = '<blockquote><p>' + inline(block.text) + '</p></blockquote>'; break;
      case 'hr': rendered = '<hr>'; break;
      default: throw new Error('Unsupported Markdown block: ' + block.type);
    }
    const after = options.afterBlock?.(block, index) || '';
    return rendered + (after ? '\n' + after : '');
  }).join('\n');
  return { html, toc, title };
}

module.exports = { parseMarkdown, renderMarkdown, escapeHtml, slugify };
