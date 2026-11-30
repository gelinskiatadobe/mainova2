/*
 * Mainova replica — home page behaviour: tariff calculator tabs and steppers.
 * Interim dynamics decision (stardust/dynamic-features.md row 3): the UI is rebuilt,
 * submit opens the source tariff result on www.mainova.de with the entered values.
 */
(() => {
  const form = document.getElementById('tarifrechner');
  if (!form) return;
  const tabs = Array.from(form.querySelectorAll('.calc__tab'));
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) {
        panel.hidden = !on;
        panel.classList.toggle('is-active', on);
        panel.querySelectorAll('input').forEach((i) => { i.disabled = !on; });
      }
    });
    // the source copies the entered PLZ across tabs
    const zip = Array.from(form.querySelectorAll('input[name="zipAndCity"]')).map((i) => i.value).find(Boolean) || '';
    form.querySelectorAll('input[name="zipAndCity"]').forEach((i) => { i.value = zip; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });

  const steppers = {
    persons: { values: [1, 2, 3, 4, 5], kwh: [1500, 2500, 3500, 4250, 5000], label: (v) => `${v} ${v === 1 ? 'Person' : 'Personen'}`, start: 1 },
    area: { values: [50, 75, 100, 125, 150, 200], kwh: [6000, 9000, 12000, 15000, 18000, 24000], label: (v) => `${v}m²`, start: 2 },
  };
  form.querySelectorAll('.calc__stepper').forEach((st) => {
    const cfg = steppers[st.dataset.step];
    if (!cfg) return;
    let idx = cfg.start;
    const display = st.querySelector('.calc__step-display');
    const spin = st.querySelector('[role="spinbutton"]');
    const kwh = st.closest('.calc__row').querySelector('input[type="number"]');
    st.querySelectorAll('.calc__step').forEach((b) => b.addEventListener('click', () => {
      idx = Math.max(0, Math.min(cfg.values.length - 1, idx + Number(b.dataset.dir)));
      const v = cfg.values[idx];
      display.textContent = cfg.label(v);
      if (spin) spin.setAttribute('aria-valuenow', String(v));
      if (kwh) kwh.value = String(cfg.kwh[idx]);
    }));
  });
})();
