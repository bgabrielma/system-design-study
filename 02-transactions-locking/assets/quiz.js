/* Practice quiz, shared by every lesson. No dependencies.
   Usage: <div id="quiz"></div> <script src="../assets/quiz.js"></script> <script>quiz('#quiz', 'Lesson name', [ ... ])</script>
   Question types (q, why and hint accept HTML written by us):
     choice  {type, topic, q, opts: [right answer first, ...], why}          options are shuffled
     fill    {type, topic, q, fields: [{label, ok: '901', unit}], hint, why}
     recall  {type, topic, q, points: ['key point', ...]}                    the learner writes, then compares
   Answers are saved in this browser (localStorage), one entry per page. Editing a question drops only its saved answer.
   To reword a question and keep its answer, list each older version in `was`, e.g. was: [{q: 'old text'}]. Keep the order of opts and points; new points go last.
   `topic` is what the summary lists when the first try was wrong, e.g. 'Lost ACK (video 1:34)'. */
function quiz(target, name, questions) {
  const root = document.querySelector(target);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const KEY = 'quiz:' + location.pathname;
  const ids = questions.map((q) => JSON.stringify([q.q, q.opts, q.fields, q.points]));
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { console.warn('Saved answers could not be read', err); }
  const saved = ids.map((id, i) => stored[id] || (questions[i].was || []).map((old) => { const o = {...questions[i], ...old}; return stored[JSON.stringify([o.q, o.opts, o.fields, o.points])]; }).find(Boolean) || {});     // what the learner did, replayed when the page opens
  const store = () => {
    try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(ids.map((id, i) => [id, saved[i]])))); }
    catch (err) { console.warn('Answers could not be saved', err); }
  };
  const result = saved.map((s) => s.first ?? null);    // true or false = right or wrong on the first try
  const graded = questions.filter((q) => q.type !== 'recall').length;
  let recallText = '';
  const summary = el('section', {className: 'q result'});
  summary.setAttribute('aria-live', 'polite');

  const settle = (i, ok) => { if (result[i] === null) result[i] = saved[i].first = ok; store(); draw(); };
  const say = (box, ok, html) => { box.className = 'feedback ' + (ok ? 'good' : 'bad'); box.innerHTML = html; };

  function draw() {
    const done = result.filter((r) => r !== null).length;
    const again = el('button', {type: 'button', textContent: 'Start over', hidden: !done});
    again.onclick = () => {
      if (!confirm('Clear your saved answers for this lesson?')) return;
      try { localStorage.removeItem(KEY); } catch (err) { console.warn('Saved answers could not be cleared', err); }
      location.reload();
    };
    if (done < questions.length) { summary.replaceChildren(el('p', {className: 'muted', textContent: `${done} of ${questions.length} answered`}), el('div', {className: 'row'}, again)); return; }
    const right = questions.filter((q, i) => q.type !== 'recall' && result[i]).length;
    const missed = questions.filter((q, i) => !result[i]).map((q) => q.topic);
    const text = `${name}: ${right} of ${graded} right on the first try.` + (missed.length ? `\nTo revisit: ${missed.join('; ')}.` : '') + (recallText ? `\nMy explanation: ${recallText}` : '');
    const copy = el('button', {type: 'button', textContent: 'Copy result for Claude'});
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
      catch { const area = el('textarea', {value: text, rows: 5}); copy.replaceWith(area); area.select(); }
    };
    summary.replaceChildren(el('h2', {textContent: `${right} of ${graded} right on the first try`}));
    if (missed.length) summary.append(el('p', {textContent: 'Worth another look:'}), el('ul', {}, ...missed.map((m) => el('li', {textContent: m}))));
    summary.append(el('div', {className: 'row'}, copy, again));
  }

  questions.forEach((q, i) => {
    const fb = el('div', {className: 'feedback'}); fb.setAttribute('aria-live', 'polite');
    const box = el('section', {className: 'q'}, el('p', {className: 'n', textContent: `Question ${i + 1} of ${questions.length}`}), el('div', {className: 'ask', innerHTML: q.q}));

    if (q.type === 'choice') {
      const opts = q.opts.map((text, j) => ({text, j, ok: j === 0}));
      const picks = saved[i].picks || [];
      for (let j = opts.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [opts[j], opts[r]] = [opts[r], opts[j]]; }
      const buttons = opts.map((o) => {
        const b = el('button', {type: 'button', className: 'opt', innerHTML: o.text});
        o.button = b;
        b.onclick = () => {
          if (!picks.includes(o.j)) picks.push(o.j);
          saved[i].picks = picks;
          settle(i, o.ok);
          b.classList.add(o.ok ? 'good' : 'bad'); b.disabled = true;
          if (o.ok) buttons.forEach((x) => { x.disabled = true; });
          say(fb, o.ok, o.ok ? `<strong>Correct.</strong> ${q.why}` : '<strong>Not that one.</strong> Try again.');
        };
        return b;
      });
      box.append(el('div', {className: 'opts'}, ...buttons), fb);
      [...picks].forEach((j) => opts.find((o) => o.j === j).button.click());
    }

    if (q.type === 'fill') {
      const inputs = q.fields.map((f) => { const n = el('input', {type: 'text', inputMode: 'numeric', autocomplete: 'off', size: 6}); return {f, n, label: el('label', {}, el('span', {textContent: f.label}), n, f.unit || '')}; });
      const show = el('button', {type: 'button', textContent: 'Show answer', hidden: true});
      const check = el('button', {type: 'submit', textContent: 'Check'});
      const finish = (head) => { saved[i].done = head; store(); inputs.forEach(({f, n}) => { n.value = f.ok; n.readOnly = true; n.className = 'good'; }); check.hidden = show.hidden = true; say(fb, true, `<strong>${head}</strong> ${q.why}`); };
      const form = el('form', {className: 'fields'}, ...inputs.map((x) => x.label), el('div', {className: 'row'}, check, show), fb);
      const grade = () => {
        if (inputs.some(({n}) => !n.value.trim())) { say(fb, false, 'Fill in every box first.'); return; }
        const marks = inputs.map(({f, n}) => { const ok = n.value.replace(/[^0-9.]/g, '') === f.ok; n.className = ok ? 'good' : 'bad'; return ok; });
        const ok = marks.every(Boolean);
        saved[i].values = inputs.map(({n}) => n.value);
        settle(i, ok);
        if (ok) finish('Correct.'); else { show.hidden = false; say(fb, false, `<strong>Not yet.</strong> ${q.hint}`); }
      };
      form.onsubmit = (e) => { e.preventDefault(); grade(); };
      show.onclick = () => finish('Answer.');
      box.append(form);
      if (saved[i].done) finish(saved[i].done);
      else if (saved[i].values) { inputs.forEach(({n}, k) => { n.value = saved[i].values[k]; }); grade(); }
    }

    if (q.type === 'recall') {
      const {text = '', compared, ticks = [], done} = saved[i];
      const area = el('textarea', {rows: 5, value: text});
      area.oninput = () => { saved[i].text = area.value; store(); }; area.setAttribute('aria-label', 'Your explanation');
      const compare = el('button', {type: 'button', textContent: 'Compare'});
      compare.onclick = () => {
        if (!area.value.trim()) { say(fb, false, 'Write your answer first, even a rough one.'); return; }
        recallText = area.value.trim(); area.readOnly = true; compare.hidden = true;
        saved[i].text = area.value; saved[i].compared = true; store();
        const checks = q.points.map((p, k) => { const c = el('input', {type: 'checkbox', checked: !!ticks[k]}); c.onchange = () => { saved[i].ticks = checks.map((x) => x.c.checked); store(); }; return {c, label: el('label', {}, c, el('span', {innerHTML: p}))}; });
        const save = el('button', {type: 'button', textContent: 'Done'});
        save.onclick = () => { checks.forEach(({c}) => { c.disabled = true; }); save.hidden = true; saved[i].done = true; settle(i, checks.every(({c}) => c.checked)); };
        fb.className = 'feedback points';
        fb.replaceChildren(el('p', {textContent: 'Tick only what you actually wrote:'}), ...checks.map((x) => x.label), save);
        if (done) save.click();
      };
      box.append(area, el('div', {className: 'row'}, compare), fb);
      if (compared) compare.click();
    }
    root.append(box);
  });
  root.append(summary); draw();
}
