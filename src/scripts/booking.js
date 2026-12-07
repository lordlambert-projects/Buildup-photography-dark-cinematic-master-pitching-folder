import { gsap } from 'gsap';

const labels = {
  service: 'Service', intent: 'Inquiry type', eventType: 'Event type', location: 'Location', date: 'Date', flexible: 'Flexible date', venue: 'Venue',
  coverage: 'Coverage', duration: 'Duration', package: 'Package interest', budget: 'Budget', requirements: 'Requirements',
  name: 'Name', email: 'Email', phone: 'Phone', preferred: 'Contact preference', message: 'Message',
};
const fieldSteps = {
  service: 0, eventType: 1, location: 1, date: 1, flexible: 1, venue: 1,
  coverage: 2, duration: 2, package: 2, budget: 2, requirements: 2,
  name: 3, email: 3, phone: 3, preferred: 3, message: 3,
};

export function booking(root, settings, reduced, signal) {
  const shell = root.querySelector('[data-booking]');
  if (!shell) return;
  const form = shell.querySelector('form');
  const steps = [...form.querySelectorAll('[data-step]')];
  const markers = [...shell.querySelectorAll('.booking-progress li')];
  const back = form.querySelector('[data-step-back]');
  const next = form.querySelector('[data-step-next]');
  const status = form.querySelector('[data-booking-status]');
  const review = form.querySelector('[data-review]');
  const coverage = form.elements.coverage;
  const packageSelect = form.elements.package;
  const params = new URLSearchParams(location.search);
  const intent = { availability: 'Availability', consultation: 'Consultation' }[params.get('intent')] || '';
  let step = 0;
  let furthest = 0;
  let animation;
  let snapshot = {};
  const selected = () => settings.services.find((service) => service.slug === form.elements.service?.value);
  const setStatus = (message) => { status.textContent = message; };
  const updateOptions = (select, choices) => {
    if (!select) return;
    const value = select.value;
    select.replaceChildren(new Option('Select an option', ''), ...choices.map((item) => new Option(item, item)));
    if (choices.includes(value)) select.value = value;
  };
  function updateCoverage() {
    const current = selected();
    const options = current?.coverage || [];
    updateOptions(coverage, options);
    if (options.length === 1) coverage.value = options[0];
    if (packageSelect) {
      updateOptions(packageSelect, current?.packages || []);
      packageSelect.disabled = !current?.packages.length;
      packageSelect.closest('label').hidden = packageSelect.disabled;
    }
  }
  function relevantFields() {
    const values = Object.fromEntries(new FormData(form));
    const parts = { ...values, service: selected()?.title };
    if (intent) parts.intent = intent;
    if (parts.flexible && !parts.date) parts.date = 'To be discussed';
    return Object.fromEntries(Object.keys(labels).filter((key) => parts[key]?.trim()).map((key) => [key, parts[key].trim()]));
  }
  const message = () => Object.entries(snapshot).map(([key, value]) => `${labels[key]}: ${value}`).join('\n');
  function populateReview() {
    snapshot = relevantFields();
    const summary = document.createElement('dl');
    for (const [key, value] of Object.entries(snapshot)) {
      const row = document.createElement('div');
      const label = Object.assign(document.createElement('dt'), { textContent: labels[key] });
      const content = Object.assign(document.createElement('dd'), { textContent: value });
      row.append(label, content);
      if (key !== 'intent') {
        const edit = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Edit' });
        edit.dataset.editStep = fieldSteps[key];
        edit.setAttribute('aria-label', `Edit ${labels[key]}`);
        row.append(edit);
      }
      summary.append(row);
    }
    review.replaceChildren(summary);
    const email = form.querySelector('[data-email-handoff]');
    const whats = form.querySelector('[data-whatsapp-handoff]');
    const subject = `Photography inquiry – ${snapshot.service || 'BuildUp'}`;
    if (email) email.href = `mailto:${settings.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message())}`;
    if (whats) whats.href = `https://wa.me/${settings.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(subject + '\n\n' + message())}`;
  }
  function go(number, focus = true) {
    if (number < 0 || number > 4) return;
    const direction = number >= step ? 1 : -1;
    step = number;
    furthest = Math.max(furthest, step);
    if (step === 2) updateCoverage();
    if (step === 4) populateReview();
    for (const [i, fieldset] of steps.entries()) {
      fieldset.hidden = i !== step;
      if (i === step) markers[i].setAttribute('aria-current', 'step');
      else markers[i].removeAttribute('aria-current');
    }
    back.hidden = step === 0;
    next.hidden = step === 4;
    setStatus('');
    if (focus) {
      steps[step].querySelector('legend').focus({ preventScroll: true });
      shell.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    if (!reduced && focus) {
      animation?.kill();
      animation = gsap.fromTo(form, { x: direction * 13, rotation: direction * 1.25, scale: .985 }, { x: 0, rotation: 0, scale: 1, duration: .39, ease: 'power3.out', clearProps: 'all' });
    }
  }
  function valid() {
    form.elements.date.required = !form.elements.flexible.checked;
    const phone = form.elements.phone;
    phone.required = form.elements.preferred.value === 'Phone';
    if (step === 0 && !selected()) {
      setStatus('Choose a service to continue.');
      steps[0].querySelector('input')?.focus();
      return false;
    }
    for (const field of steps[step].querySelectorAll('input, select, textarea')) {
      if (field.required && typeof field.value === 'string' && field.type === 'text' && !field.value.trim()) field.value = '';
      if (!field.checkValidity()) {
        field.setAttribute('aria-invalid', 'true');
        const text = field.validity.typeMismatch ? 'Enter a valid email address.' : `Complete the ${(labels[field.name] || 'required').toLowerCase()} field to continue.`;
        setStatus(text);
        field.focus();
        return false;
      }
      field.removeAttribute('aria-invalid');
    }
    return true;
  }
  const advance = () => { if (step < 4 && valid()) go(step + 1); };
  if (params.has('service')) {
    for (const input of form.querySelectorAll('[name="service"]')) {
      if (params.get('service') === input.value) { input.checked = true; break; }
    }
  }
  updateCoverage();
  form.addEventListener('change', (event) => {
    if (event.target.name === 'service') updateCoverage();
    if (event.target.name === 'flexible') form.elements.date.required = !form.elements.flexible.checked;
  }, { signal });
  form.addEventListener('input', (event) => event.target.removeAttribute('aria-invalid'), { signal });
  form.addEventListener('submit', (event) => { event.preventDefault(); advance(); }, { signal });
  next.addEventListener('click', advance, { signal });
  back.addEventListener('click', () => go(step - 1), { signal });
  review.addEventListener('click', (event) => {
    const button = event.target.closest('[data-edit-step]');
    if (button && Number(button.dataset.editStep) < furthest) go(Number(button.dataset.editStep));
  }, { signal });
  form.querySelector('[data-copy-inquiry]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(message()); setStatus('Inquiry copied.'); }
    catch { setStatus('Copy is unavailable in this browser. Select the summary or use email.'); }
  }, { signal });
  form.querySelector('[data-submit-inquiry]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    setStatus('Sending your inquiry…');
    try {
      const result = await fetch(settings.contact.formEndpoint, {
        method: 'POST', body: JSON.stringify(snapshot), headers: { 'Content-Type': 'application/json' }, signal,
      });
      if (!result.ok) throw Error('Endpoint returned an error');
      setStatus('Your inquiry was submitted to the studio.');
    } catch {
      if (!signal.aborted) { setStatus('The inquiry could not be submitted. Try again or use a contact handoff.'); button.disabled = false; }
    }
  }, { signal });
  signal.addEventListener('abort', () => animation?.kill(), { once: true });
}
