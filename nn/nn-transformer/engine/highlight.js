/* ===========================================================
   Deck engine — small offline syntax highlighter (Hl).
   Hl.code(source, lang) → HTML with token spans (classes hl-k, hl-s, hl-n, hl-c, hl-f, hl-key, hl-p, hl-v).
   Languages: bash, yaml, json, python, js, sql, hcl (Terraform), docker, promql, log, text.
   Good enough for slides (keywords, strings, numbers, comments, keys); not a parser.
   =========================================================== */
(function () {
  'use strict';
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const KW = {
    bash: 'if then else fi for do done while case esac in function return export local sudo echo cd ls cat grep curl kubectl docker terraform git apt pip python3 npm node systemctl',
    python: 'def class return if elif else for while in import from as with try except finally raise yield lambda async await not and or is None True False pass break continue',
    js: 'const let var function return if else for while of in new class extends import from export default async await try catch throw typeof null undefined true false',
    sql: 'select from where and or group by order limit join left right inner on as insert into values update set delete create table index count sum avg having',
    hcl: 'resource variable output provider module data locals terraform true false null for in if',
    docker: 'FROM RUN COPY ADD CMD ENTRYPOINT ENV EXPOSE WORKDIR USER ARG LABEL VOLUME HEALTHCHECK AS',
    promql: 'sum rate irate avg max min by without histogram_quantile increase count topk offset',
  };
  // per language: ordered [class, regex source]; first match wins at each position
  const common = (kw, extra = []) => [
    ...extra,
    ['hl-s', /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`/.source],
    ['hl-n', /\b\d+(?:\.\d+)?(?:ms|s|Mi|Gi|Ki|%|k|m)?\b/.source],
    ['hl-k', `\\b(?:${kw.split(' ').join('|')})\\b`],
  ];
  const RULES = {
    bash: common(KW.bash, [['hl-c', /#.*$/.source], ['hl-v', /\$\{?[A-Za-z_][\w]*\}?/.source], ['hl-f', /(?<=\s)--?[\w-]+/.source]]),
    python: common(KW.python, [['hl-c', /#.*$/.source], ['hl-f', /\b[A-Za-z_]\w*(?=\()/.source]]),
    js: common(KW.js, [['hl-c', /\/\/.*$/.source], ['hl-f', /\b[A-Za-z_$][\w$]*(?=\()/.source]]),
    sql: common(KW.sql, [['hl-c', /--.*$/.source]]),
    hcl: common(KW.hcl, [['hl-c', /#.*$|\/\/.*$/.source], ['hl-key', /^\s*[\w-]+(?=\s*=)/.source]]),
    docker: common(KW.docker, [['hl-c', /#.*$/.source]]),
    promql: common(KW.promql, [['hl-key', /\b[a-z_:]+(?=\{|\[|\s*\))/.source], ['hl-p', /\[[\dsmh]+\]/.source]]),
    yaml: [['hl-c', /#.*$/.source], ['hl-key', /^\s*-?\s*[\w.\-/]+(?=:)/.source], ['hl-s', /"(?:\\.|[^"\\])*"|'[^']*'/.source], ['hl-n', /\b\d+(?:\.\d+)?(?:Mi|Gi|m|s|ms)?\b/.source], ['hl-k', /\b(?:true|false|null|yes|no)\b/.source]],
    json: [['hl-key', /"(?:\\.|[^"\\])*"(?=\s*:)/.source], ['hl-s', /"(?:\\.|[^"\\])*"/.source], ['hl-n', /-?\b\d+(?:\.\d+)?\b/.source], ['hl-k', /\b(?:true|false|null)\b/.source]],
    log: [['hl-n', /^\S*\d{2}:\d{2}:\d{2}\S*/.source], ['hl-p', /\b(?:ERROR|FATAL|FAIL(?:ED)?|CRITICAL)\b/.source], ['hl-v', /\b(?:WARN(?:ING)?)\b/.source], ['hl-s', /\b(?:INFO|OK|SUCCEEDED|200)\b/.source], ['hl-key', /\b[\w.]+(?==)/.source]],
    text: [],
  };
  function line(src, lang) {
    const rules = RULES[lang] || RULES.text;
    if (!rules.length) return esc(src);
    const re = new RegExp(rules.map(([, r]) => `(${r})`).join('|'), 'g');
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      if (m[0] === '') { re.lastIndex++; continue; }
      const gi = m.slice(1).findIndex((x) => x !== undefined);
      out += esc(src.slice(last, m.index)) + `<span class="${rules[gi][0]}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(src.slice(last));
  }
  window.Hl = {
    langs: Object.keys(RULES),
    /** whole source → array of highlighted lines */
    lines: (src, lang) => String(src).replace(/\n$/, '').split('\n').map((l) => line(l, lang)),
    code: (src, lang) => window.Hl.lines(src, lang).join('\n'),
  };
})();
