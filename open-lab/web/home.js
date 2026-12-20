/* Copyright 2026 Mebs Loghdey and contributors. SPDX-License-Identifier: Apache-2.0 */
'use strict';
(() => {
  const cases = {A: {event: 504, reference: 480}, C: {event: 480, reference: 456}};
  const x = tick => 48 + (tick - 448) * 5;
  for (const button of document.querySelectorAll('[data-case]')) {
    button.addEventListener('click', () => {
      const name = button.dataset.case;
      const selected = cases[name];
      const after = Math.round(selected.event / 120) * 120 - selected.reference;
      for (const b of document.querySelectorAll('[data-case]')) { b.classList.toggle('selected', b === button); b.setAttribute('aria-pressed', String(b === button)); }
      const reference = document.getElementById('ref-mark'); reference.setAttribute('x1', x(selected.reference)); reference.setAttribute('x2', x(selected.reference));
      document.getElementById('event-mark').setAttribute('cx', x(selected.event));
      const refLabel = document.getElementById('ref-label'); refLabel.textContent = selected.reference; refLabel.setAttribute('x', x(selected.reference) + 14);
      const eventLabel = document.getElementById('event-label'); eventLabel.textContent = selected.event; eventLabel.setAttribute('x', x(selected.event) + 16);
      const value = document.getElementById('after-value'); value.replaceChildren(document.createTextNode((after > 0 ? '+' : '') + after + ' ')); const unit = document.createElement('small'); unit.textContent = 'ticks'; value.append(unit);
      document.getElementById('case-explanation').textContent = name === 'A' ? 'A: 504 − 480 = 24. Snap event 504 to 480: the gap becomes 0.' : 'C: 480 − 456 = 24. Event 480 is already on the grid: the gap remains +24.';
      document.getElementById('trace-description').textContent = `Case ${name} has reference tick ${selected.reference} and event tick ${selected.event}, a positive gap of 24 ticks.`;
    });
  }
})();
