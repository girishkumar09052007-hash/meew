import { JSDOM } from 'jsdom';

const dom = new JSDOM();
const doc = dom.window.document;

const container = doc.createElement('div');
container.className = 'reason-step';
container.innerHTML = `
  <h2>Why do you want to disable Social Detox?</h2>
  <p class="hint">Take a moment to reflect on your decision (minimum 20 characters)</p>
  <textarea 
    id="reason-input" 
    rows="4" 
    placeholder="I want to disable because..."
    aria-label="Reason for disabling Social Detox"
    aria-describedby="char-counter"
  ></textarea>
  <div id="char-counter" class="char-counter" aria-live="polite">
    <span class="current">0</span> / 20 characters
  </div>
`;

console.log('Container HTML:', container.innerHTML);
console.log('Textarea found:', container.querySelector('#reason-input'));
console.log('Counter found:', container.querySelector('#char-counter'));
console.log('Counter aria-live:', container.querySelector('#char-counter')?.getAttribute('aria-live'));
