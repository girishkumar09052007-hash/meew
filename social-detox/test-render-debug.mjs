import { JSDOM } from 'jsdom';

const dom = new JSDOM();
global.document = dom.window.document;
global.HTMLElement = dom.window.HTMLElement;
global.HTMLTextAreaElement = dom.window.HTMLTextAreaElement;

// Simulate the render method
const container = document.createElement('div');
container.className = 'reason-step';

// Create heading
const heading = document.createElement('h2');
heading.textContent = 'Why do you want to disable Social Detox?';
container.appendChild(heading);

// Create hint
const hint = document.createElement('p');
hint.className = 'hint';
hint.textContent = 'Take a moment to reflect on your decision (minimum 20 characters)';
container.appendChild(hint);

// Create textarea
const textarea = document.createElement('textarea');
textarea.id = 'reason-input';
textarea.rows = 4;
textarea.placeholder = 'I want to disable because...';
textarea.setAttribute('aria-label', 'Reason for disabling Social Detox');
textarea.setAttribute('aria-describedby', 'char-counter');
container.appendChild(textarea);

// Create character counter
const charCounter = document.createElement('div');
charCounter.id = 'char-counter';
charCounter.className = 'char-counter';
charCounter.setAttribute('aria-live', 'polite');

const currentCharCount = document.createElement('span');
currentCharCount.className = 'current';
currentCharCount.textContent = '0';

charCounter.appendChild(currentCharCount);
charCounter.appendChild(document.createTextNode(' / 20 characters'));
container.appendChild(charCounter);

console.log('Container children:', container.children.length);
console.log('Container HTML:', container.innerHTML);
console.log('Query #char-counter:', container.querySelector('#char-counter'));
console.log('Query textarea:', container.querySelector('textarea'));
console.log('Char counter ID:', charCounter.id);
console.log('Char counter getAttribute:', charCounter.getAttribute('id'));
