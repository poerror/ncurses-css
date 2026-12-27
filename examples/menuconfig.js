'use strict';

const $ = (id) => document.getElementById(id);
const STORE = 'ncurses-css-menuconfig';

const symbols = [];   // every option that has a name, with the menus that lead to it
let stack = [{ label: 'Linux/x86 Kernel Configuration', items: KCONFIG, index: 0 }];
let button = 0;
let saved = '';

(function register(items, parents) {
  for (const item of items) {
    item.value ??= item.type === 'string' ? '' : 'n';
    if (item.name) symbols.push({ item, parents });
    if (item.items) register(item.items, [...parents, item]);
  }
})(KCONFIG, []);

const symbol = (name) => symbols.find((entry) => entry.item.name === name).item;
const current = () => stack[stack.length - 1];
const isSwitch = (item) => item.type === 'bool' || item.type === 'tristate';
const isOpen = (item) => item.type === 'menu' || item.value !== 'n';
const selectable = () => current().items.filter((item) => item.type !== 'comment');
const selected = () => selectable()[current().index];

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/* ---------- Configuration ---------- */

// Without loadable modules, everything that was <M> behaves as built-in.
function valueOf(item) {
  return item.value === 'm' && symbol('MODULES').value === 'n' ? 'y' : item.value;
}

function setValue(item, value) {
  if (!isSwitch(item) || item.forced) return;
  if (value === 'm' && (item.type === 'bool' || symbol('MODULES').value === 'n')) value = 'y';
  item.value = value;
}

function cycle(item) {
  const states = item.type === 'tristate' && symbol('MODULES').value === 'y' ? ['n', 'm', 'y'] : ['n', 'y'];
  setValue(item, states[(states.indexOf(valueOf(item)) + 1) % states.length]);
}

function dotConfig() {
  const lines = ['#', '# Automatically generated file; DO NOT EDIT.', '# Linux/x86 Kernel Configuration', '#'];
  (function write(items) {
    for (const item of items) {
      if (item.type === 'menu') lines.push('', '#', `# ${item.label}`, '#');
      if (isSwitch(item)) lines.push(valueOf(item) === 'n' ? `# CONFIG_${item.name} is not set` : `CONFIG_${item.name}=${valueOf(item)}`);
      if (item.type === 'string') lines.push(`CONFIG_${item.name}=${item.pattern ? item.value : JSON.stringify(item.value)}`);
      if (item.type === 'choice') {
        for (const [name] of item.options) lines.push(name === item.value ? `CONFIG_${name}=y` : `# CONFIG_${name} is not set`);
      }
      if (item.items && isOpen(item)) write(item.items);
    }
  })(KCONFIG);
  return lines.join('\n') + '\n';
}

const snapshot = () => JSON.stringify(symbols.map(({ item }) => [item.name, item.value]));

function restore(json) {
  for (const [name, value] of JSON.parse(json)) {
    const entry = symbols.find(({ item }) => item.name === name);
    if (entry && !entry.item.forced) entry.item.value = value;
  }
}

function save() {
  saved = snapshot();
  try { localStorage.setItem(STORE, saved); } catch { /* storage is blocked, keep it in memory */ }
}

/* ---------- Main menu ---------- */

function prefix(item) {
  if (item.type === 'comment') return '    *** ';
  if (item.type === 'string') return `(${item.value}) `;
  if (!isSwitch(item)) return '    ';
  const mark = { n: ' ', m: 'M', y: '*' }[valueOf(item)];
  if (item.forced) return `-${mark}- `;
  return item.type === 'bool' ? `[${mark}] ` : `<${mark}> `;
}

function suffix(item) {
  if (item.type === 'comment') return ' ***';
  if (item.type === 'choice') return ` (${item.options.find(([name]) => name === item.value)[1]})`;
  return '';
}

function arrow(item) {
  if (item.type !== 'choice' && !item.items) return '';
  return isOpen(item) ? '  --->' : '  ----';
}

// Y, N, M and H are commands, so they are never used as hotkeys.
const hotkeyIndex = (label) => label.search(/[a-gi-lo-xz]/i);

function render() {
  const menu = current();
  const theme = symbol('NCURSES_CSS_THEME').value.replace('THEME_', '').toLowerCase();
  document.documentElement.dataset.ncTheme = theme;

  $('menu-title').textContent = menu.label;
  $('path').textContent = stack.slice(1).map((entry) => `> ${entry.label}`).join(' ');

  let index = 0;
  $('menu').replaceChildren(...menu.items.map((item) => {
    if (item.type === 'comment') {
      return el('li', { role: 'presentation' }, el('span', {}, prefix(item) + item.label + suffix(item)));
    }
    const position = index++;
    const at = hotkeyIndex(item.label);
    const row = el('li', { id: `option-${position}`, role: 'option' }, el('a', {},
      prefix(item) + item.label.slice(0, Math.max(at, 0)),
      el('span', { className: 'hotkey' }, at < 0 ? '' : item.label[at]),
      item.label.slice(at + 1) + suffix(item),
      el('span', { className: 'arrow' }, arrow(item))));
    row.firstChild.addEventListener('mousemove', () => { if (menu.index !== position) select(position, false); });
    row.addEventListener('click', () => { select(position); activate(); });
    return row;
  }));
  select(menu.index);
}

function select(index, scroll = true) {
  const count = selectable().length;
  current().index = Math.max(0, Math.min(index, count - 1));
  for (const row of $('menu').querySelectorAll('[role=option]')) {
    const active = row.id === `option-${current().index}`;
    row.classList.toggle('active', active);
    row.setAttribute('aria-selected', active);
    if (active && scroll) row.scrollIntoView({ block: 'nearest' });
  }
  $('menu').setAttribute('aria-activedescendant', `option-${current().index}`);
  updateMore();
}

function updateMore() {
  const list = $('menu');
  $('more-up').hidden = list.scrollTop < 2;
  $('more-down').hidden = list.scrollTop + list.clientHeight > list.scrollHeight - 2;
}

function setButton(index) {
  const buttons = [...$('buttons').children];
  button = (index + buttons.length) % buttons.length;
  buttons.forEach((node, i) => node.classList.toggle('active', i === button));
}

function open(item) {
  stack.push({ label: item.label, items: item.items, index: 0 });
  render();
}

async function activate() {
  const item = selected();
  if (item.items && isOpen(item)) return open(item);
  if (isSwitch(item)) cycle(item);
  if (item.type === 'string') await editString(item);
  if (item.type === 'choice') await choose(item);
  render();
}

async function back() {
  if (stack.length > 1) {
    stack.pop();
    return render();
  }
  if (snapshot() === saved) return finish('No changes to save.');
  const answer = await dialog({
    title: '', body: [message('Do you wish to save your new configuration?\n(Press <ESC> to continue kernel configuration.)')],
    buttons: ['Yes', 'No'],
  });
  if (answer === 'Yes') { save(); finish('configuration written to .config'); }
  if (answer === 'No') { restore(saved); finish('Your configuration changes were NOT saved.'); }
}

/* ---------- Dialogs ---------- */

const message = (text) => el('p', { className: 'message' }, text);

// Resolves with the label of the button, or with '' when the user presses Escape.
function dialog({ title, body, buttons, focus }) {
  const form = el('form', { method: 'dialog', className: 'content' }, ...body);
  if (title) form.prepend(el('h2', { className: 'title' }, title));
  const row = el('div', { className: 'buttons' }, ...buttons.map((label, i) =>
    el('button', { className: i ? 'btn' : 'btn active', value: label }, label)));
  form.append(row);
  const box = el('dialog', { className: 'box' }, form);
  if (title) box.setAttribute('aria-label', title);
  box.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const at = [...row.children].indexOf(document.activeElement);
    if (step && at >= 0) row.children[(at + step + row.children.length) % row.children.length].focus();
  });
  document.body.append(box);
  box.showModal();
  (focus || row.firstChild).focus();
  return new Promise((resolve) => box.addEventListener('close', () => {
    box.remove();
    if (!$('app').hidden) $('menu').focus();
    resolve(box.returnValue);
  }));
}

async function ask(title, text, value, pattern) {
  const input = el('input', { type: 'text', id: 'answer', value, autocomplete: 'off', spellcheck: false });
  if (pattern) { input.pattern = pattern; input.required = true; }
  const group = el('div', { className: 'input-group' }, el('label', { htmlFor: 'answer' }, text), input);
  const answer = await dialog({ title, body: [group], buttons: ['Ok'], focus: input });
  return answer ? input.value : null;
}

async function editString(item) {
  const text = item.pattern ? 'Please enter a decimal value.' : 'Please enter a string value.';
  const value = await ask(item.label, text, item.value, item.pattern);
  if (value !== null) item.value = value;
}

async function choose(item) {
  const inputs = item.options.map(([value, label]) =>
    [el('input', { type: 'radio', name: 'choice', value, checked: value === item.value }), ` ${label}`]);
  const list = el('ul', { className: 'radiolist' }, ...inputs.map((parts) => el('li', {}, el('label', {}, ...parts))));
  const answer = await dialog({
    title: item.label, buttons: ['Select'], focus: list.querySelector(':checked'),
    body: [message('Use the arrow keys to choose an option, then press <Enter>.'), list],
  });
  if (answer) item.value = list.querySelector(':checked').value;
}

function help() {
  const item = selected();
  const entry = symbols.find((candidate) => candidate.item === item);
  const text = [item.help || 'There is no help available for this option.'];
  if (entry) {
    text.unshift(`CONFIG_${item.name}:\n`);
    text.push('', `Symbol: ${item.name} [=${isSwitch(item) ? valueOf(item) : item.value}]`, `Type  : ${item.type}`,
      'Location:', ...['Main menu', ...entry.parents.map((parent) => parent.label)].map((label, i) => `${'  '.repeat(i + 1)}-> ${label}`));
  }
  return textDialog(item.label, text.join('\n'));
}

function textDialog(title, text) {
  const box = el('pre', { className: 'textbox', tabIndex: 0 }, text);
  return dialog({ title, body: [box], buttons: ['Exit'] });
}

async function saveDialog() {
  save();
  const answer = await dialog({ title: 'Save', body: [message('The configuration was saved in this browser.')], buttons: ['Ok', 'Show .config'] });
  if (answer === 'Show .config') await textDialog('.config', dotConfig());
}

async function search() {
  const query = await ask('Search Configuration Parameter', 'Enter part of a symbol or of its name (with or without "CONFIG_")', '');
  if (!query) return;
  const needle = query.trim().replace(/^CONFIG_/i, '').toLowerCase();
  const found = symbols.filter(({ item, parents }) => parents.every(isOpen)
    && (item.name.toLowerCase().includes(needle) || item.label.toLowerCase().includes(needle)));
  if (!found.length) {
    await dialog({ title: 'Search Results', body: [message('No matches found.')], buttons: ['Ok'] });
    return;
  }
  let target;
  const list = el('ul', { className: 'menu' }, ...found.map((entry) => {
    const link = el('a', { href: '#' }, `${entry.item.name} - ${entry.item.label}`);
    link.addEventListener('click', (event) => {
      event.preventDefault();
      target = entry;
      link.closest('dialog').close();
    });
    return el('li', {}, link);
  }));
  list.addEventListener('keydown', (event) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const links = [...list.querySelectorAll('a')];
    links[Math.max(0, Math.min(links.indexOf(document.activeElement) + step, links.length - 1))].focus();
  });
  await dialog({ title: 'Search Results', body: [message('Choose a result to jump to it.'), list], buttons: ['Exit'], focus: list.querySelector('a') });
  if (target) jump(target);
}

function jump({ item, parents }) {
  stack = [stack[0]];
  for (const step of [...parents, item]) {
    current().index = selectable().indexOf(step);
    if (step !== item) stack.push({ label: step.label, items: step.items, index: 0 });
  }
  render();
}

/* ---------- Shell, shown after Exit ---------- */

function finish(text) {
  $('app').hidden = true;
  $('shell').hidden = false;
  $('output').textContent = `${text}\n\n*** End of the configuration.\n*** Execute 'make' to start the build or try 'make help'.\n`;
  document.querySelector('[data-command=build]').focus();
}

function start() {
  $('shell').hidden = true;
  $('app').hidden = false;
  stack = [{ ...stack[0], index: 0 }];
  setButton(0);
  render();
  $('menu').focus();
}

async function build() {
  const enabled = symbols.filter(({ item, parents }) => isSwitch(item) && valueOf(item) !== 'n' && parents.every(isOpen));
  const line = message('');
  const gauge = el('div', { className: 'gauge' });
  gauge.setAttribute('role', 'progressbar');
  gauge.setAttribute('aria-label', 'Building the kernel');
  let step = 0;
  const tick = () => {
    const { item } = enabled[Math.min(step, enabled.length - 1)];
    const percent = Math.round((step / enabled.length) * 100);
    line.textContent = `  CC ${valueOf(item) === 'm' ? '[M] ' : '     '}${item.name.toLowerCase()}.o`;
    gauge.style.setProperty('--value', percent);
    gauge.setAttribute('aria-valuenow', percent);
    if (step++ < enabled.length) return;
    clearInterval(timer);
    gauge.closest('dialog').close('done');
  };
  const timer = setInterval(tick, 60);
  const closed = dialog({ title: 'make', body: [line, gauge], buttons: ['Cancel'] });
  tick();
  const done = (await closed) === 'done';
  clearInterval(timer);
  $('output').textContent = done
    ? `Kernel: arch/x86/boot/bzImage is ready  (#1)\n\nNothing was compiled, of course. This is a web page.\n`
    : 'make: *** [Makefile:1: vmlinux] Interrupt\n';
  document.querySelector('[data-command=menuconfig]').focus();
}

/* ---------- Input ---------- */

const actions = { select: activate, exit: back, help, save: saveDialog, search };

$('buttons').addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  setButton([...$('buttons').children].indexOf(target));
  $('menu').focus();
  actions[target.dataset.action]();
});

$('shell').addEventListener('click', (event) => {
  const command = event.target.dataset.command;
  if (command === 'menuconfig') start();
  if (command === 'build') build();
});

$('menu').addEventListener('scroll', updateMore);
addEventListener('resize', updateMore);

document.addEventListener('keydown', (event) => {
  if ($('app').hidden || document.querySelector('dialog') || event.ctrlKey || event.metaKey || event.altKey) return;
  const { key } = event;
  const onControl = event.target.closest('button, a[href]');
  if (onControl && (key === 'Enter' || key === ' ')) return;

  const page = Math.max(1, Math.floor($('menu').clientHeight / $('menu').firstChild.offsetHeight) - 1);
  const index = current().index;
  const moves = { ArrowUp: index - 1, ArrowDown: index + 1, PageUp: index - page, PageDown: index + page, Home: 0, End: Infinity };
  const item = selected();

  if (key in moves) select(moves[key]);
  else if (key === 'ArrowLeft') setButton(button - 1);
  else if (key === 'ArrowRight') setButton(button + 1);
  else if (key === 'Enter') Object.values(actions)[button]();
  else if (key === 'Escape') back();
  else if (key === '?' || key.toLowerCase() === 'h') help();
  else if (key === '/') search();
  else if (/^[ynm]$/i.test(key)) { setValue(item, key.toLowerCase()); render(); }
  else if (key === ' ') { if (isSwitch(item)) { cycle(item); render(); } else activate(); }
  else if (/^[a-z]$/i.test(key)) {
    const items = selectable();
    const matches = (candidate) => candidate.label[hotkeyIndex(candidate.label)]?.toLowerCase() === key.toLowerCase();
    const next = items.findIndex((candidate, i) => i > index && matches(candidate));
    const target = next >= 0 ? next : items.findIndex(matches);
    if (target < 0) return;
    select(target);
  } else return;
  event.preventDefault();
});

saved = snapshot();
try {
  const stored = localStorage.getItem(STORE);
  if (stored) { restore(stored); saved = snapshot(); }
} catch { /* storage is blocked or damaged, start with the defaults */ }
start();
