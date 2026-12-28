(function installConvertMarkdown(window) {
    'use strict';

    const STYLE = {
        root: 'display:flex;flex-direction:column;gap:14px;text-align:start;unicode-bidi:plaintext;overflow-wrap:anywhere;',
        paragraph: 'margin:0;line-height:1.6;unicode-bidi:plaintext;',
        heading: 'display:flex;align-items:center;gap:8px;margin:0;font-weight:700;line-height:1.35;unicode-bidi:plaintext;',
        badge: 'display:inline-block;padding:2px 8px;border-radius:999px;border:1px solid currentColor;font-size:.6rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.55;vertical-align:middle;',
        list: 'margin:0;padding-inline-start:20px;line-height:1.6;',
        code: "padding:1px 5px;border-radius:5px;border:1px solid currentColor;font-size:.8em;opacity:.9;font-family:ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace;cursor:pointer;",
        codeBlock: 'margin:0;border-radius:8px;border:1px solid currentColor;overflow:hidden;background:color-mix(in srgb,currentColor 4%,transparent);',
        codeHeader: 'display:flex;align-items:center;justify-content:space-between;padding:6px 12px;border-bottom:1px solid currentColor;font-size:.75rem;font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",monospace;opacity:.85;user-select:none;',
        codeLang: 'font-weight:600;text-transform:capitalize;',
        copyBtn: 'background:none;border:none;padding:3px;margin:0;cursor:pointer;color:inherit;opacity:.7;display:inline-flex;align-items:center;justify-content:center;border-radius:4px;line-height:1;',
        pre: 'margin:0;padding:12px;overflow:auto;line-height:1.5;tab-size:4;direction:ltr;text-align:left;border:none;border-radius:0;',
        quote: 'margin:0;padding:8px 12px;border-inline-start:3px solid currentColor;line-height:1.6;opacity:.85;font-size:.9rem;unicode-bidi:plaintext;',
        rule: 'width:100%;height:1px;margin:0;border:0;background:currentColor;opacity:.2;',
        table: 'width:100%;border-collapse:collapse;line-height:1.5;',
        cell: 'padding:7px 9px;border:1px solid currentColor;text-align:start;vertical-align:top;',
        image: 'max-width:100%;height:auto;border-radius:6px;vertical-align:middle;',
        task: 'margin-inline-end:7px;vertical-align:middle;accent-color:currentColor;',
        definition: 'margin:0;line-height:1.6;',
        term: 'margin-top:6px;font-weight:700;',
        description: 'margin:0;padding-inline-start:20px;',
        footnotes: 'margin:0;padding:10px 12px 0;border-top:1px solid currentColor;opacity:.8;font-size:.9em;',
        container: 'margin:0;padding:10px 12px;border-inline-start:3px solid currentColor;border-radius:6px;background:color-mix(in srgb,currentColor 6%,transparent);line-height:1.6;unicode-bidi:plaintext;'
    };

    const ESCAPABLE = /[\\`*{}\[\]()#+\-.!_>~|]/;
    const FENCE = /^( {0,3})(`{3,}|~{3,}|"{3,})(.*)$/;
    const LIST = /^( *)([-+*]|\d+[.)])\s+(.*)$/;
    const HEADING = /^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+\s*)?$/;
    const REF = /^\s{0,3}\[([^\]]+)\]:\s*(?:<([^>]+)>|(\S+))(?:\s+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?\s*$/;
    const FOOTNOTE = /^\s{0,3}\[\^([^\]]+)\]:\s*(.*)$/;
    const ABBREVIATION = /^\*\[([^\]]+)\]:\s*(.+)$/;
    const EXTERNAL_LINK_ATTRIBUTES = ' target="_blank" rel="noopener noreferrer" style="color: var(--accent-primary);"';
    const HEADING_SIZES = ['1.75rem', '1.5rem', '1.27rem', '1.12rem', '1rem', '.9rem'];
    const COPY_ICON_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
    const CHECK_ICON_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

    function headingStyle(level) {
        return STYLE.heading + 'font-size:' + HEADING_SIZES[level - 1] + ';';
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
    }

    function escapeAttribute(value) {
        return escapeHtml(value).replace(/'/g, '&#39;');
    }

    function decodeUrlForCheck(value) {
        return value
            .replace(/&#(x[0-9a-f]+|\d+);?/gi, (_, code) => String.fromCodePoint(code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : parseInt(code, 10)))
            .replace(/&(colon|tab|newline);?/gi, (_, name) => ({ colon: ':', tab: '\t', newline: '\n' })[name.toLowerCase()]);
    }

    function safeUrl(raw, image) {
        if (typeof raw !== 'string') return null;
        const value = raw.trim().replace(/[\u0000-\u001F\u007F\s]+/g, '');
        if (!value) return null;
        const checked = decodeUrlForCheck(value).replace(/[\u0000-\u001F\u007F\s]+/g, '');
        try {
            const url = new URL(checked, window.document.baseURI);
            if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
            if (!image && (url.protocol === 'mailto:' || url.protocol === 'tel:')) return url.href;
        } catch (_) {}
        return null;
    }

    function placeholder(store, html) {
        const key = '\uE000' + store.length + '\uE001';
        store.push(html);
        return key;
    }

    function restorePlaceholders(value, store) {
        return value.replace(/\uE000(\d+)\uE001/g, (_, index) => store[Number(index)]);
    }

    function findClosingBracket(text, start) {
        let depth = 0;
        for (let i = start; i < text.length; i += 1) {
            if (text[i] === '\\') { i += 1; continue; }
            if (text[i] === '[') depth += 1;
            if (text[i] === ']') {
                depth -= 1;
                if (depth === 0) return i;
            }
        }
        return -1;
    }

    function findClosingParen(text, start) {
        let depth = 0;
        for (let i = start; i < text.length; i += 1) {
            if (text[i] === '\\') { i += 1; continue; }
            if (text[i] === '(') depth += 1;
            if (text[i] === ')') {
                depth -= 1;
                if (depth === 0) return i;
            }
        }
        return -1;
    }

    function parseDestination(value) {
        const match = value.trim().match(/^(?:<([^>]+)>|(\S+?))(?:\s+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?$/);
        if (!match) return null;
        return { url: match[1] || match[2], title: match[3] || match[4] || match[5] || '' };
    }

    function applyTypographer(value) {
        const copy = String.fromCharCode(169);
        const registered = String.fromCharCode(174);
        const paragraph = String.fromCharCode(167);
        const trademark = String.fromCharCode(8482);
        const plusMinus = String.fromCharCode(177);
        const ellipsis = String.fromCharCode(8230);
        const emDash = String.fromCharCode(8212);
        const enDash = String.fromCharCode(8211);
        const leftDouble = String.fromCharCode(8220);
        const rightDouble = String.fromCharCode(8221);
        const leftSingle = String.fromCharCode(8216);
        const rightSingle = String.fromCharCode(8217);
        return value
            .replace(/\(c\)/gi, copy)
            .replace(/\(r\)/gi, registered)
            .replace(/\(p\)/gi, paragraph)
            .replace(/\(tm\)/gi, trademark)
            .replace(/\+\-/g, plusMinus)
            .replace(/\.\.\./g, ellipsis)
            .replace(/---/g, emDash)
            .replace(/--/g, enDash)
            .replace(/([!?])\1{3,}/g, '$1$1$1')
            .replace(/,{2,}/g, ',')
            .replace(/"([^"\n]+)"/g, leftDouble + '$1' + rightDouble)
            .replace(/'([^'\n]+)'/g, leftSingle + '$1' + rightSingle);
    }

    function applyAbbreviations(value, state) {
        const store = [];
        for (const [term, title] of Object.entries(state.abbreviations)) {
            const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const matcher = new RegExp('(^|[^\\w])(' + escaped + ')(?![\\w])', 'g');
            value = value.split(/(<[^>]*>)/g).map(part => {
                if (part.startsWith('<')) return part;
                return part.replace(matcher, (_, before, matched) => {
                    const key = '\uE020' + store.length + '\uE021';
                    store.push('<abbr title="' + escapeAttribute(title) + '">' + matched + '</abbr>');
                    return before + key;
                });
            }).join('');
        }
        return value.replace(/\uE020(\d+)\uE021/g, (_, index) => store[Number(index)]);
    }

    function formatPlain(text, state) {
        let value = escapeHtml(text)
            .replace(/ {2,}\n/g, '<br>')
            .replace(/\\\n/g, '<br>');

        value = value.replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>');
        value = value.replace(/\+\+(?=\S)([\s\S]*?\S)\+\+/g, '<ins>$1</ins>');
        value = value.replace(/==(?=\S)([\s\S]*?\S)==/g, '<mark>$1</mark>');
        value = value.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>');
        value = value.replace(/__(?=\S)([\s\S]*?\S)__(?!\w)/g, '<strong>$1</strong>');
        value = value.replace(/(^|[^*])\*(?=\S)([^*\n]*?\S)\*(?!\*)/g, '$1<em>$2</em>');
        value = value.replace(/(^|[^\w])_(?=\S)([^_\n]*?\S)_(?!\w)/g, '$1<em>$2</em>');
        value = value.replace(/\^([^\^\n]+)\^/g, '<sup>$1</sup>');
        value = value.replace(/(^|[^~])~(?=\S)([^~\n]*?\S)~(?!~)/g, '$1<sub>$2</sub>');
        // value = applyEmoji(value);
        value = applyTypographer(value);
        value = applyAbbreviations(value, state);
        return value.replace(/\uE010([0-9a-f]+)\uE011/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
    }

    function useFootnote(state, key, body) {
        const normalized = key.trim().toLowerCase();
        if (!normalized) return null;
        if (!state.footnotes[normalized]) state.footnotes[normalized] = { body: body || '', number: 0, refs: 0 };
        const footnote = state.footnotes[normalized];
        if (!footnote.body && body) footnote.body = body;
        if (!footnote.number) {
            footnote.number = state.footnoteOrder.length + 1;
            state.footnoteOrder.push(normalized);
        }
        footnote.refs += 1;
        return '<sup><a href="#md-fn-' + footnote.number + '" id="md-fnref-' + footnote.number + '-' + footnote.refs + '" aria-label="Footnote ' + footnote.number + '">' + footnote.number + '</a></sup>';
    }

    function renderInline(source, state) {
        const store = [];
        let output = '';
        let buffer = '';
        const flush = () => {
            if (buffer) {
                output += formatPlain(buffer, state);
                buffer = '';
            }
        };

        for (let i = 0; i < source.length; i += 1) {
            const char = source[i];
            if (char === '\\' && i + 1 < source.length && ESCAPABLE.test(source[i + 1])) {
                // test
                buffer += '\uE010' + source.charCodeAt(i + 1).toString(16) + '\uE011';
                i += 1;
                continue;
            }
            if (char === '`') {
                let count = 1;
                while (source[i + count] === '`') count += 1;
                const marker = '`'.repeat(count);
                const end = source.indexOf(marker, i + count);
                if (end !== -1) {
                    flush();
                    let code = source.slice(i + count, end).replace(/\n/g, ' ');
                    if (code.length > 1 && code[0] === ' ' && code[code.length - 1] === ' ') code = code.slice(1, -1);
                    output += placeholder(store, '<code class="md-inline-code" dir="auto" title="Click to copy" style="' + STYLE.code + '">' + escapeHtml(code) + '</code>');
                    i = end + count - 1;
                    continue;
                }
            }
            if (char === '^' && source[i + 1] === '[') {
                const end = source.indexOf(']', i + 2);
                if (end !== -1) {
                    const footnote = useFootnote(state, 'inline-' + state.inlineFootnotes, source.slice(i + 2, end));
                    state.inlineFootnotes += 1;
                    if (footnote) {
                        flush();
                        output += placeholder(store, footnote);
                        i = end;
                        continue;
                    }
                }
            }
            const isImage = char === '!' && source[i + 1] === '[';
            if (char === '[' || isImage) {
                const labelStart = i + (isImage ? 1 : 0);
                const labelEnd = findClosingBracket(source, labelStart);
                if (labelEnd !== -1) {
                    const label = source.slice(labelStart + 1, labelEnd);
                    if (!isImage && label[0] === '^' && label.length > 1) {
                        const footnote = useFootnote(state, label.slice(1));
                        if (footnote) {
                            flush();
                            output += placeholder(store, footnote);
                            i = labelEnd;
                            continue;
                        }
                    }
                    let destination = null;
                    let end = labelEnd;
                    if (source[labelEnd + 1] === '(') {
                        const parenEnd = findClosingParen(source, labelEnd + 1);
                        if (parenEnd !== -1) {
                            destination = parseDestination(source.slice(labelEnd + 2, parenEnd));
                            end = parenEnd;
                        }
                    } else if (source[labelEnd + 1] === '[') {
                        const refEnd = source.indexOf(']', labelEnd + 2);
                        if (refEnd !== -1) {
                            const key = source.slice(labelEnd + 2, refEnd).trim().toLowerCase() || label.trim().toLowerCase();
                            destination = state.references[key] || null;
                            end = refEnd;
                        }
                    }
                    if (destination) {
                        const url = safeUrl(destination.url, isImage);
                        flush();
                        if (url) {
                            const title = destination.title ? ' title="' + escapeAttribute(destination.title) + '"' : '';
                            output += placeholder(store, isImage
                                ? '<img src="' + escapeAttribute(url) + '" alt="' + escapeAttribute(label.replace(/[*_~`]/g, '')) + '"' + title + ' loading="lazy" referrerpolicy="no-referrer" style="' + STYLE.image + '">'
                                : '<a href="' + escapeAttribute(url) + '"' + title + EXTERNAL_LINK_ATTRIBUTES + '>' + renderInline(label, state) + '</a>');
                        } else {
                            output += isImage ? escapeHtml(label) : renderInline(label, state);
                        }
                        i = end;
                        continue;
                    }
                }
            }
            if (char === '<') {
                const end = source.indexOf('>', i + 1);
                if (end !== -1) {
                    const candidate = source.slice(i + 1, end);
                    const url = safeUrl(candidate, false);
                    if (url && /^(https?:|mailto:)/i.test(candidate)) {
                        flush();
                        output += placeholder(store, '<a href="' + escapeAttribute(url) + '"' + EXTERNAL_LINK_ATTRIBUTES + '>' + escapeHtml(candidate) + '</a>');
                        i = end;
                        continue;
                    }
                }
            }
            if (char === 'h' || char === 'H' || char === 'w' || char === 'W') {
                const bareUrl = source.slice(i).match(/^(https?:\/\/[^\s<>()]+|www\.[^\s<>()]+)/i);
                if (bareUrl) {
                    let label = bareUrl[0].replace(/[.,!?;:]+$/, '');
                    const url = safeUrl(/^www\./i.test(label) ? 'https://' + label : label, false);
                    if (url && label) {
                        flush();
                        output += placeholder(store, '<a href="' + escapeAttribute(url) + '"' + EXTERNAL_LINK_ATTRIBUTES + '>' + escapeHtml(label) + '</a>');
                        i += label.length - 1;
                        continue;
                    }
                }
            }
            buffer += char;
        }
        flush();
        return restorePlaceholders(output, store);
    }

    function splitTableRow(line) {
        let value = line.trim();
        if (value.startsWith('|')) value = value.slice(1);
        if (value.endsWith('|') && !value.endsWith('\\|')) value = value.slice(0, -1);
        const cells = [];
        let cell = '';
        let escaped = false;
        for (const char of value) {
            if (escaped) { cell += char; escaped = false; }
            else if (char === '\\') escaped = true;
            else if (char === '|') { cells.push(cell.trim()); cell = ''; }
            else cell += char;
        }
        cells.push(cell.trim());
        return cells;
    }

    function tableDivider(line) {
        return splitTableRow(line).length > 0 && splitTableRow(line).every(cell => /^:?-{3,}:?$/.test(cell));
    }

    function isHr(line) {
        return /^ {0,3}((\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(line);
    }

    function renderList(lines, start, state) {
        const first = lines[start].match(LIST);
        const baseIndent = first[1].length;
        const ordered = /^\d/.test(first[2]);
        const tag = ordered ? 'ol' : 'ul';
        const firstNumber = ordered ? Number(first[2].match(/^\d+/)[0]) : 1;
        const items = [];
        let index = start;

        while (index < lines.length) {
            const match = lines[index].match(LIST);
            if (!match || match[1].length !== baseIndent || /^\d/.test(match[2]) !== ordered || (!ordered && match[2] !== first[2])) break;
            const content = [match[3]];
            index += 1;
            while (index < lines.length) {
                const next = lines[index];
                const nextMatch = next.match(LIST);
                const indent = (next.match(/^ */) || [''])[0].length;
                if (nextMatch && indent === baseIndent) break;
                if (next.trim() === '') { content.push(''); index += 1; continue; }
                if (indent <= baseIndent) break;
                content.push(next.slice(Math.min(next.length, baseIndent + 2)));
                index += 1;
            }
            let body = content.join('\n').trim();
            let task = '';
            const taskMatch = body.match(/^\[([ xX])\]\s+/);
            if (taskMatch) {
                task = '<input type="checkbox" disabled' + (taskMatch[1].toLowerCase() === 'x' ? ' checked' : '') + ' style="' + STYLE.task + '">';
                body = body.slice(taskMatch[0].length);
            }
            const nested = body.search(/\n\s*(?:[-+*]|\d+[.)])\s+/);
            let itemHtml;
            if (nested !== -1) {
                const head = body.slice(0, nested).trim();
                const nestedLines = body.slice(nested + 1).split('\n');
                itemHtml = (head ? '<div dir="auto">' + task + renderInline(head, state) + '</div>' : task) + renderBlocks(nestedLines, state);
            } else {
                itemHtml = task + renderInline(body.replace(/\n+/g, ' '), state);
            }
            items.push('<li dir="auto">' + itemHtml + '</li>');
        }
        const startAttribute = ordered && firstNumber !== 1 ? ' start="' + firstNumber + '"' : '';
        return { html: '<' + tag + startAttribute + ' dir="auto" style="' + STYLE.list + '">' + items.join('') + '</' + tag + '>', next: index };
    }

    function renderBlocks(lines, state) {
        const output = [];
        let index = 0;
        const paragraph = [];
        const flushParagraph = () => {
            if (!paragraph.length) return;
            output.push('<p dir="auto" style="' + STYLE.paragraph + '">' + renderInline(paragraph.join('\n'), state) + '</p>');
            paragraph.length = 0;
        };

        while (index < lines.length) {
            const line = lines[index];
            if (!line.trim()) { flushParagraph(); index += 1; continue; }

            const container = line.match(/^ {0,3}:::\s*([a-z0-9_-]+)\s*$/i);
            if (container) {
                let close = index + 1;
                while (close < lines.length && !/^ {0,3}:::\s*$/.test(lines[close])) close += 1;
                if (close < lines.length) {
                    flushParagraph();
                    const kind = container[1];
                    output.push('<section dir="auto" style="' + STYLE.container + '"><span style="' + STYLE.badge + '">' + escapeHtml(kind) + '</span>' + renderBlocks(lines.slice(index + 1, close), state) + '</section>');
                    index = close + 1;
                    continue;
                }
            }

            const firstDefinition = index + 1 < lines.length && lines[index + 1].match(/^(?: {0,3}:| {1,3}~)\s+(.*)$/);
            if (firstDefinition && line.trim()) {
                flushParagraph();
                const term = line.trim();
                const definitions = [];
                index += 1;
                while (index < lines.length) {
                    const marker = lines[index].match(/^(?: {0,3}:| {1,3}~)\s+(.*)$/);
                    if (!marker) break;
                    index += 1;
                    const body = [marker[1]];
                    while (index < lines.length) {
                        if (lines[index].match(/^(?: {0,3}:| {1,3}~)\s+(.*)$/)) break;
                        if (index + 1 < lines.length && lines[index + 1].match(/^(?: {0,3}:| {1,3}~)\s+(.*)$/)) break;
                        if (!lines[index].trim()) {
                            if (index + 1 < lines.length && /^ {2,}/.test(lines[index + 1])) {
                                body.push('');
                                index += 1;
                                continue;
                            }
                            break;
                        }
                        if (/^ {0,3}(?:#|>|:::)/.test(lines[index]) || LIST.test(lines[index])) break;
                        body.push(lines[index].replace(/^ {0,4}/, ''));
                        index += 1;
                    }
                    definitions.push(body);
                }
                output.push('<dl dir="auto" style="' + STYLE.definition + '"><dt dir="auto" style="' + STYLE.term + '">' + renderInline(term, state) + '</dt>' + definitions.map(body => '<dd dir="auto" style="' + STYLE.description + '">' + renderBlocks(body, state) + '</dd>').join('') + '</dl>');
                continue;
            }

            const fence = line.match(FENCE);
            if (fence) {
                flushParagraph();
                const marker = fence[2];
                const languageMatch = fence[3].trim().match(/^[\w+-]+/);
                const lang = languageMatch ? languageMatch[0] : 'Plain text';
                const code = [];
                index += 1;
                while (index < lines.length && !new RegExp('^ {0,3}' + marker[0] + '{' + marker.length + ',}\\s*$').test(lines[index])) {
                    code.push(lines[index]);
                    index += 1;
                }
                if (index < lines.length) index += 1;
                output.push(
                    '<div class="md-code-block" style="' + STYLE.codeBlock + '">' +
                    '<div class="md-code-header" style="' + STYLE.codeHeader + '">' +
                    '<span class="md-code-lang" style="' + STYLE.codeLang + '">' + escapeHtml(lang) + '</span>' +
                    '<button type="button" class="md-code-copy" aria-label="Copy code" title="Copy code" style="' + STYLE.copyBtn + '">' + COPY_ICON_SVG + '</button>' +
                    '</div>' +
                    '<pre dir="ltr" style="' + STYLE.pre + '"><code data-language="' + escapeAttribute(lang) + '">' + escapeHtml(code.join('\n')) + '</code></pre>' +
                    '</div>'
                );
                continue;
            }
            if (/^ {4}/.test(line)) {
                flushParagraph();
                const code = [];
                while (index < lines.length && (/^ {4}/.test(lines[index]) || !lines[index].trim())) {
                    code.push(lines[index].startsWith('    ') ? lines[index].slice(4) : '');
                    index += 1;
                }
                const lang = 'Plain text';
                output.push(
                    '<div class="md-code-block" style="' + STYLE.codeBlock + '">' +
                    '<div class="md-code-header" style="' + STYLE.codeHeader + '">' +
                    '<span class="md-code-lang" style="' + STYLE.codeLang + '">' + escapeHtml(lang) + '</span>' +
                    '<button type="button" class="md-code-copy" aria-label="Copy code" title="Copy code" style="' + STYLE.copyBtn + '">' + COPY_ICON_SVG + '</button>' +
                    '</div>' +
                    '<pre dir="ltr" style="' + STYLE.pre + '"><code data-language="' + escapeAttribute(lang) + '">' + escapeHtml(code.join('\n').replace(/\n+$/, '')) + '</code></pre>' +
                    '</div>'
                );
                continue;
            }
            const heading = line.match(HEADING);
            if (heading) {
                flushParagraph();
                const level = heading[1].length;
                output.push('<h' + level + ' dir="auto" style="' + headingStyle(level) + '">' + renderInline(heading[2], state) + '</h' + level + '>');
                index += 1;
                continue;
            }
            if (index + 1 < lines.length && /^ {0,3}(=+|-+)\s*$/.test(lines[index + 1]) && line.trim()) {
                flushParagraph();
                const level = lines[index + 1].trim()[0] === '=' ? 1 : 2;
                output.push('<h' + level + ' dir="auto" style="' + headingStyle(level) + '">' + renderInline(line.trim(), state) + '</h' + level + '>');
                index += 2;
                continue;
            }
            if (isHr(line)) {
                flushParagraph();
                output.push('<hr style="' + STYLE.rule + '">');
                index += 1;
                continue;
            }
            if (/^ {0,3}>/.test(line)) {
                flushParagraph();
                const quoteLines = [];
                while (index < lines.length && /^ {0,3}>/.test(lines[index])) {
                    quoteLines.push(lines[index].replace(/^ {0,3}>\s?/, ''));
                    index += 1;
                }
                const alert = quoteLines[0] && quoteLines[0].match(/^\[!([a-z0-9_-]+)\]\s*$/i);
                const alertBadge = alert ? '<span style="' + STYLE.badge + '">' + escapeHtml(alert[1]) + '</span>' : '';
                if (alert) quoteLines.shift();
                output.push('<blockquote dir="auto" style="' + STYLE.quote + '">' + alertBadge + renderBlocks(quoteLines, state) + '</blockquote>');
                continue;
            }
            if (line.includes('|') && index + 1 < lines.length && tableDivider(lines[index + 1])) {
                flushParagraph();
                const headers = splitTableRow(line);
                const dividers = splitTableRow(lines[index + 1]);
                const alignments = dividers.map(cell => cell.startsWith(':') && cell.endsWith(':') ? 'center' : cell.endsWith(':') ? 'end' : cell.startsWith(':') ? 'start' : 'start');
                index += 2;
                const rows = [];
                while (index < lines.length && lines[index].includes('|') && lines[index].trim()) {
                    rows.push(splitTableRow(lines[index]));
                    index += 1;
                }
                const cell = (tag, content, column) => '<' + tag + ' dir="auto" style="' + STYLE.cell + 'text-align:' + alignments[column % alignments.length] + ';">' + renderInline(content || '', state) + '</' + tag + '>';
                output.push('<div style="overflow:auto;"><table dir="auto" style="' + STYLE.table + '"><thead><tr>' + headers.map((value, column) => cell('th', value, column)).join('') + '</tr></thead><tbody>' + rows.map(row => '<tr>' + headers.map((_, column) => cell('td', row[column] || '', column)).join('') + '</tr>').join('') + '</tbody></table></div>');
                continue;
            }
            if (LIST.test(line)) {
                flushParagraph();
                const list = renderList(lines, index, state);
                output.push(list.html);
                index = list.next;
                continue;
            }
            paragraph.push(line);
            index += 1;
        }
        flushParagraph();
        return output.join('');
    }

    function renderFootnotes(state) {
        if (!state.footnoteOrder.length) return '';
        const items = state.footnoteOrder.map(key => {
            const footnote = state.footnotes[key];
            const back = String.fromCharCode(0x21A9);
            const backlinks = Array.from({ length: footnote.refs }, (_, index) => ' <a href="#md-fnref-' + footnote.number + '-' + (index + 1) + '" aria-label="Back to footnote reference">' + back + '</a>').join('');
            return '<li id="md-fn-' + footnote.number + '" dir="auto">' + renderBlocks(footnote.body.split('\n'), state) + backlinks + '</li>';
        }).join('');
        return '<section dir="auto" aria-label="Footnotes" style="' + STYLE.footnotes + '"><ol style="' + STYLE.list + '">' + items + '</ol></section>';
    }

    window.convertMarkdown = function convertMarkdown(markdownText) {
        if (markdownText === null || markdownText === undefined) return '';
        const state = {
            references: Object.create(null),
            abbreviations: Object.create(null),
            footnotes: Object.create(null),
            footnoteOrder: [],
            inlineFootnotes: 1
        };
        const source = String(markdownText).replace(/\r\n?/g, '\n').split('\n');
        const lines = [];

        for (let index = 0; index < source.length; index += 1) {
            const footnote = source[index].match(FOOTNOTE);
            if (footnote) {
                const body = [footnote[2]];
                index += 1;
                while (index < source.length) {
                    if (!source[index].trim()) {
                        if (index + 1 < source.length && /^(?: {2,}|\t)/.test(source[index + 1])) {
                            body.push('');
                            index += 1;
                            continue;
                        }
                        break;
                    }
                    if (!/^(?: {2,}|\t)/.test(source[index])) break;
                    body.push(source[index].replace(/^(?: {1,4}|\t)/, ''));
                    index += 1;
                }
                index -= 1;
                state.footnotes[footnote[1].trim().toLowerCase()] = { body: body.join('\n'), number: 0, refs: 0 };
                continue;
            }
            const abbreviation = source[index].match(ABBREVIATION);
            if (abbreviation) {
                state.abbreviations[abbreviation[1]] = abbreviation[2];
                continue;
            }
            const reference = source[index].match(REF);
            if (reference) {
                state.references[reference[1].trim().toLowerCase()] = { url: reference[2] || reference[3], title: reference[4] || reference[5] || reference[6] || '' };
                continue;
            }
            lines.push(source[index]);
        }
        return '<div class="convert-markdown" dir="auto" style="' + STYLE.root + '">' + renderBlocks(lines, state) + renderFootnotes(state) + '</div>';
    };

    function copyTextToClipboard(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise((resolve, reject) => {
            try {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                const success = document.execCommand('copy');
                document.body.removeChild(ta);
                if (success) resolve();
                else reject(new Error('execCommand failed'));
            } catch (err) {
                reject(err);
            }
        });
    }

    if (typeof document !== 'undefined') {
        document.addEventListener('click', function (e) {
            const copyBtn = e.target.closest('.md-code-copy');
            if (copyBtn) {
                e.stopPropagation();
                const wrapper = copyBtn.closest('.md-code-block') || (copyBtn.parentElement ? copyBtn.parentElement.parentElement : null);
                const codeEl = wrapper ? wrapper.querySelector('pre code') : null;
                if (codeEl) {
                    copyTextToClipboard(codeEl.textContent).then(() => {
                        copyBtn.innerHTML = CHECK_ICON_SVG;
                        setTimeout(() => {
                            copyBtn.innerHTML = COPY_ICON_SVG;
                        }, 1500);
                    }).catch(() => {});
                }
                return;
            }

            const codeEl = e.target.closest('code');
            if (codeEl && !codeEl.closest('pre')) {
                copyTextToClipboard(codeEl.textContent).then(() => {
                    const prevBackground = codeEl.style.background;
                    const prevTransition = codeEl.style.transition;
                    codeEl.style.transition = 'background 0.15s ease';
                    codeEl.style.background = 'color-mix(in srgb, currentColor 20%, transparent)';
                    setTimeout(() => {
                        codeEl.style.background = prevBackground;
                        codeEl.style.transition = prevTransition;
                    }, 400);
                }).catch(() => {});
            }
        });
    }
})(window);
