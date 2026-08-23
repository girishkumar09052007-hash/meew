# Design Document: Disable Protection

## 1. Overview

The Disable Protection feature adds a multi-step challenge system that prevents impulsive disabling of the Social Detox extension. When users attempt to turn off the master switch, they must complete four sequential steps: a breathing exercise, reason articulation, math problem, and OTP verification via Gmail.

### 1.1 Design Goals

- **Intentional Friction**: Create deliberate obstacles that encourage reflection without being punitive
- **Progressive Commitment**: Each step increases investment in the decision-making process
- **Emotional Engagement**: Use the cat character to create gentle guilt and emotional connection
- **Security**: Ensure OTP handling follows best practices for temporary credential management
- **Accessibility**: Support keyboard navigation and screen readers throughout the challenge
- **Session Persistence**: Allow users to resume progress if they accidentally close the modal

### 1.2 Integration Points

- **Popup UI**: Master switch click handler intercepts disable attempts
- **Storage System**: Extends existing storage module for challenge session and OTP management
- **Settings Panel**: Adds Gmail registration interface
- **Cat Character**: Reuses existing cat rendering system with new guilt-inducing messages

## 2. Architecture

### 2.1 Component Structure

```
src/
├── disable-protection/
│   ├── challenge-modal.ts          # Main modal orchestrator
│   ├── steps/
│   │   ├── breathing-step.ts       # Step 1: Breathing exercise
│   │   ├── reason-step.ts          # Step 2: Reason input
│   │   ├── math-step.ts            # Step 3: Math problem
│   │   └── otp-step.ts             # Step 4: OTP verification
│   ├── challenge-session.ts        # Session state management
│   ├── otp-service.ts              # OTP generation and email delivery
│   └── types.ts                    # Type definitions
├── storage.ts                      # Extended with new storage keys
└── popup.ts                        # Modified master toggle handler
```

### 2.2 Data Flow

```
User clicks Master Switch (OFF)
         ↓
popup.ts intercepts click
         ↓
challenge-modal.ts opens
         ↓
Step 1: Breathing Exercise (30s timer)
         ↓
Step 2: Reason Input (min 20 chars)
         ↓
Step 3: Math Problem (validate answer)
         ↓
Step 4: OTP Verification
    ├─→ Generate 6-digit OTP
    ├─→ Send via email service
    ├─→ Store with 5-min expiration
    └─→ Validate user input
         ↓
On success: Disable extension + clear session
On cancel: Close modal + keep enabled
```

## 3. Detailed Component Design

### 3.1 Challenge Modal (`challenge-modal.ts`)

**Responsibility**: Orchestrates the multi-step challenge flow, manages UI state, and coordinates between steps.


**Key Methods**:
- `open()`: Initializes modal, loads session state, displays first incomplete step
- `close()`: Hides modal, preserves session state if incomplete
- `cancel()`: Closes modal, clears session and OTP, keeps extension enabled
- `advanceStep()`: Validates current step, advances to next, updates progress indicator
- `completeChallenge()`: Disables extension, clears session/OTP, closes modal

**State Management**:
```typescript
interface ChallengeModalState {
  isOpen: boolean
  currentStep: 1 | 2 | 3 | 4
  stepData: {
    breathingComplete: boolean
    reasonText: string
    mathAnswer: number | null
    otpEntered: string
  }
}
```

**UI Structure**:
```html
<div id="challenge-modal" class="modal-overlay">
  <div class="modal-content">
    <div class="progress-indicator">Step X of 4</div>
    <div class="cat-character">
      <img src="..." alt="Cat mascot" />
      <p class="cat-message"><!-- Step-specific message --></p>
    </div>
    <div class="step-container">
      <!-- Dynamic step content injected here -->
    </div>
    <div class="modal-actions">
      <button class="cancel-btn">Cancel</button>
      <button class="next-btn" disabled>Next</button>
    </div>
  </div>
</div>
```

**Accessibility**:
- Modal traps focus within its boundaries
- ESC key triggers cancel
- ARIA live region announces step changes
- All buttons have descriptive labels

### 3.2 Breathing Step (`breathing-step.ts`)

**Responsibility**: Displays a 30-second guided breathing animation with timer.

**Implementation**:
```typescript
export class BreathingStep {
  private remainingSeconds: number = 30
  private intervalId: number | null = null
  
  render(): HTMLElement {
    const container = document.createElement('div')
    container.className = 'breathing-step'
    container.innerHTML = `
      <h2>Take a moment to breathe</h2>
      <div class="breathing-animation" aria-hidden="true">
        <div class="breathing-circle"></div>
      </div>
      <div class="timer" aria-live="polite">
        <span class="seconds">${this.remainingSeconds}</span> seconds remaining
      </div>
      <p class="sr-only">A 30-second breathing exercise is in progress.</p>
    `
    return container
  }
  
  start(onComplete: () => void): void {
    this.intervalId = window.setInterval(() => {
      this.remainingSeconds--
      this.updateTimer()
      if (this.remainingSeconds === 0) {
        this.stop()
        onComplete()
      }
    }, 1000)
  }
  
  stop(): void {
    if (this.intervalId) clearInterval(this.intervalId)
  }
}
```


**Animation**: CSS-based pulsing circle that scales from 1.0 to 1.5 over 4 seconds (inhale 4s, hold 2s, exhale 4s pattern).

**Cat Message**: "Let's take a deep breath together. You've got this! 🐱"

### 3.3 Reason Step (`reason-step.ts`)

**Responsibility**: Collects user's reason for disabling with minimum 20-character validation.

**Implementation**:
```typescript
export class ReasonStep {
  private textarea: HTMLTextAreaElement | null = null
  private charCounter: HTMLElement | null = null
  
  render(): HTMLElement {
    const container = document.createElement('div')
    container.className = 'reason-step'
    container.innerHTML = `
      <h2>Why do you want to disable Social Detox?</h2>
      <p class="hint">Take a moment to reflect on your decision (minimum 20 characters)</p>
      <textarea 
        id="reason-input" 
        rows="4" 
        placeholder="I want to disable because..."
        aria-label="Reason for disabling"
        aria-describedby="char-counter"
      ></textarea>
      <div id="char-counter" class="char-counter" aria-live="polite">
        <span class="current">0</span> / 20 characters
      </div>
    `
    return container
  }
  
  attachListeners(onValidChange: (valid: boolean, text: string) => void): void {
    this.textarea = document.getElementById('reason-input') as HTMLTextAreaElement
    this.charCounter = document.getElementById('char-counter')
    
    this.textarea.addEventListener('input', () => {
      const text = this.textarea!.value
      const count = text.length
      const valid = count >= 20
      
      this.charCounter!.querySelector('.current')!.textContent = count.toString()
      this.charCounter!.classList.toggle('valid', valid)
      
      onValidChange(valid, text)
    })
  }
  
  getValue(): string {
    return this.textarea?.value.trim() ?? ''
  }
}
```

**Cat Message**: "I'll miss you... but I understand if you need to go. Can you tell me why? 😿"

### 3.4 Math Step (`math-step.ts`)

**Responsibility**: Generates and validates simple arithmetic problems.

**Implementation**:
```typescript
export class MathStep {
  private num1: number = 0
  private num2: number = 0
  private correctAnswer: number = 0
  private input: HTMLInputElement | null = null
  private errorEl: HTMLElement | null = null
  
  generateProblem(): void {
    this.num1 = Math.floor(Math.random() * 41) + 10  // 10-50
    this.num2 = Math.floor(Math.random() * 41) + 10  // 10-50
    this.correctAnswer = this.num1 + this.num2
  }
  
  render(): HTMLElement {
    this.generateProblem()
    
    const container = document.createElement('div')
    container.className = 'math-step'
    container.innerHTML = `
      <h2>Solve this problem to continue</h2>
      <p class="hint">This ensures you're making a deliberate decision</p>
      <div class="math-problem" aria-label="Math problem">
        <span class="number">${this.num1}</span>
        <span class="operator">+</span>
        <span class="number">${this.num2}</span>
        <span class="equals">=</span>
        <input 
          type="number" 
          id="math-answer" 
          placeholder="?" 
          aria-label="Answer"
          aria-describedby="math-error"
        />
      </div>
      <div id="math-error" class="error-message" role="alert"></div>
    `
    return container
  }
  
  attachListeners(onCorrect: () => void): void {
    this.input = document.getElementById('math-answer') as HTMLInputElement
    this.errorEl = document.getElementById('math-error')
    
    this.input.addEventListener('input', () => {
      const answer = parseInt(this.input!.value)
      if (answer === this.correctAnswer) {
        this.errorEl!.textContent = '✓ Correct!'
        this.errorEl!.className = 'success-message'
        onCorrect()
      }
    })
  }
  
  validateAnswer(): boolean {
    const answer = parseInt(this.input?.value ?? '')
    if (answer === this.correctAnswer) {
      return true
    }
    
    this.errorEl!.textContent = '✗ Incorrect. Try this new problem:'
    this.errorEl!.className = 'error-message'
    
    // Generate new problem
    const container = this.input!.closest('.math-step')!
    const newContent = this.render()
    container.replaceWith(newContent)
    this.attachListeners(() => {})
    
    return false
  }
}
```

**Cat Message**: "Are you sure about this? Prove you're thinking clearly! 🤔"


### 3.5 OTP Step (`otp-step.ts`)

**Responsibility**: Displays OTP input, validates against stored code, handles resend.

**Implementation**:
```typescript
export class OTPStep {
  private input: HTMLInputElement | null = null
  private statusEl: HTMLElement | null = null
  private resendBtn: HTMLButtonElement | null = null
  
  render(email: string): HTMLElement {
    const maskedEmail = this.maskEmail(email)
    
    const container = document.createElement('div')
    container.className = 'otp-step'
    container.innerHTML = `
      <h2>Final Verification</h2>
      <p class="hint">We've sent a 6-digit code to <strong>${maskedEmail}</strong></p>
      <p class="expiry-notice">Code expires in 5 minutes</p>
      <input 
        type="text" 
        id="otp-input" 
        maxlength="6" 
        pattern="[0-9]{6}"
        placeholder="000000"
        aria-label="Enter 6-digit verification code"
        aria-describedby="otp-status"
      />
      <div id="otp-status" class="status-message" role="alert"></div>
      <button id="resend-otp" class="resend-btn" type="button">
        Resend Code
      </button>
    `
    return container
  }
  
  attachListeners(
    onValidInput: (code: string) => void,
    onResend: () => void
  ): void {
    this.input = document.getElementById('otp-input') as HTMLInputElement
    this.statusEl = document.getElementById('otp-status')
    this.resendBtn = document.getElementById('resend-otp') as HTMLButtonElement
    
    this.input.addEventListener('input', () => {
      const code = this.input!.value
      if (code.length === 6 && /^\d{6}$/.test(code)) {
        onValidInput(code)
      }
    })
    
    this.resendBtn.addEventListener('click', () => {
      this.statusEl!.textContent = 'Sending new code...'
      this.statusEl!.className = 'status-message info'
      onResend()
    })
  }
  
  showError(message: string): void {
    this.statusEl!.textContent = message
    this.statusEl!.className = 'status-message error'
  }
  
  showSuccess(): void {
    this.statusEl!.textContent = '✓ Code verified!'
    this.statusEl!.className = 'status-message success'
  }
  
  private maskEmail(email: string): string {
    const [local, domain] = email.split('@')
    const masked = local.slice(0, 2) + '***' + local.slice(-1)
    return `${masked}@${domain}`
  }
}
```

**Cat Message**: "This is your last chance to reconsider. I believe in you! 💪"

### 3.6 Challenge Session Management (`challenge-session.ts`)

**Responsibility**: Persists challenge progress to allow resumption after accidental closure.

**Storage Schema**:
```typescript
interface ChallengeSession {
  startedAt: number           // Unix timestamp
  currentStep: 1 | 2 | 3 | 4
  completedSteps: number[]    // Array of completed step numbers
  reasonText?: string         // Saved from step 2
  expiresAt: number          // startedAt + 10 minutes
}
```

**Key Methods**:
```typescript
export class ChallengeSessionManager {
  private static STORAGE_KEY = 'challengeSession'
  private static SESSION_TIMEOUT_MS = 10 * 60 * 1000  // 10 minutes
  
  static async save(session: Partial<ChallengeSession>): Promise<void> {
    const existing = await this.load()
    const updated = {
      ...existing,
      ...session,
      startedAt: existing?.startedAt ?? Date.now(),
      expiresAt: existing?.expiresAt ?? Date.now() + this.SESSION_TIMEOUT_MS
    }
    await browser.storage.local.set({ [this.STORAGE_KEY]: updated })
  }
  
  static async load(): Promise<ChallengeSession | null> {
    const result = await browser.storage.local.get(this.STORAGE_KEY)
    const session = result[this.STORAGE_KEY] as ChallengeSession | undefined
    
    if (!session) return null
    
    // Check expiration
    if (Date.now() > session.expiresAt) {
      await this.clear()
      return null
    }
    
    return session
  }
  
  static async clear(): Promise<void> {
    await browser.storage.local.remove(this.STORAGE_KEY)
  }
}
```


### 3.7 OTP Service (`otp-service.ts`)

**Responsibility**: Generates OTPs, sends emails, manages temporary storage with expiration.

**Storage Schema**:
```typescript
interface OTPData {
  code: string          // 6-digit code
  createdAt: number     // Unix timestamp
  expiresAt: number     // createdAt + 5 minutes
  attemptsRemaining: number  // Rate limiting
}
```

**Implementation**:
```typescript
export class OTPService {
  private static STORAGE_KEY = 'otpData'
  private static OTP_EXPIRY_MS = 5 * 60 * 1000  // 5 minutes
  private static MAX_ATTEMPTS_PER_HOUR = 5
  
  static generate(): string {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }
  
  static async sendOTP(email: string): Promise<{ success: boolean; error?: string }> {
    // Check rate limiting
    const rateLimit = await this.checkRateLimit()
    if (!rateLimit.allowed) {
      return { 
        success: false, 
        error: `Too many attempts. Try again in ${rateLimit.minutesUntilReset} minutes.` 
      }
    }
    
    const code = this.generate()
    const now = Date.now()
    
    // Store OTP
    const otpData: OTPData = {
      code,
      createdAt: now,
      expiresAt: now + this.OTP_EXPIRY_MS,
      attemptsRemaining: this.MAX_ATTEMPTS_PER_HOUR - 1
    }
    await browser.storage.local.set({ [this.STORAGE_KEY]: otpData })
    
    // Send email via EmailJS
    try {
      await this.sendEmail(email, code)
      return { success: true }
    } catch (error) {
      console.error('[OTP] Email send failed:', error)
      return { 
        success: false, 
        error: 'Failed to send email. Please check your connection and try again.' 
      }
    }
  }
  
  static async verify(inputCode: string): Promise<{ valid: boolean; error?: string }> {
    const result = await browser.storage.local.get(this.STORAGE_KEY)
    const otpData = result[this.STORAGE_KEY] as OTPData | undefined
    
    if (!otpData) {
      return { valid: false, error: 'No verification code found. Please request a new one.' }
    }
    
    if (Date.now() > otpData.expiresAt) {
      await this.clear()
      return { valid: false, error: 'Code expired. Please request a new one.' }
    }
    
    if (inputCode !== otpData.code) {
      return { valid: false, error: 'Incorrect code. Please try again.' }
    }
    
    // Valid code - clear it
    await this.clear()
    return { valid: true }
  }
  
  static async clear(): Promise<void> {
    await browser.storage.local.remove(this.STORAGE_KEY)
  }
  
  private static async sendEmail(to: string, code: string): Promise<void> {
    const settings = await this.getEmailSettings()
    
    const templateParams = {
      to_email: to,
      otp_code: code,
      expiry_minutes: '5'
    }
    
    // Using EmailJS (https://www.emailjs.com/)
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: settings.serviceId,
        template_id: settings.templateId,
        user_id: settings.publicKey,
        template_params: templateParams
      })
    })
    
    if (!response.ok) {
      throw new Error(`EmailJS error: ${response.status}`)
    }
  }
  
  private static async getEmailSettings(): Promise<{
    serviceId: string
    templateId: string
    publicKey: string
  }> {
    const result = await browser.storage.local.get('emailServiceConfig')
    return result.emailServiceConfig ?? {
      serviceId: '',
      templateId: '',
      publicKey: ''
    }
  }
  
  private static async checkRateLimit(): Promise<{
    allowed: boolean
    minutesUntilReset?: number
  }> {
    const result = await browser.storage.local.get('otpRateLimit')
    const rateLimit = result.otpRateLimit as {
      attempts: number
      resetAt: number
    } | undefined
    
    const now = Date.now()
    
    if (!rateLimit || now > rateLimit.resetAt) {
      // Reset window
      await browser.storage.local.set({
        otpRateLimit: {
          attempts: 0,
          resetAt: now + 60 * 60 * 1000  // 1 hour
        }
      })
      return { allowed: true }
    }
    
    if (rateLimit.attempts >= this.MAX_ATTEMPTS_PER_HOUR) {
      const minutesUntilReset = Math.ceil((rateLimit.resetAt - now) / 60000)
      return { allowed: false, minutesUntilReset }
    }
    
    // Increment attempts
    await browser.storage.local.set({
      otpRateLimit: {
        ...rateLimit,
        attempts: rateLimit.attempts + 1
      }
    })
    
    return { allowed: true }
  }
}
```


## 4. Storage Extensions

### 4.1 New Storage Keys

Add to `storage.ts`:

```typescript
const STORAGE_KEYS = {
  // ... existing keys
  CHALLENGE_SESSION: 'challengeSession',
  OTP_DATA: 'otpData',
  OTP_RATE_LIMIT: 'otpRateLimit',
  REGISTERED_GMAIL: 'registeredGmail',
  EMAIL_SERVICE_CONFIG: 'emailServiceConfig'
} as const
```

### 4.2 Settings Extension

Add to `Settings` interface in `types.ts`:

```typescript
export interface Settings {
  // ... existing fields
  registeredGmail?: string  // Gmail for OTP delivery
}
```

### 4.3 Gmail Registration Methods

Add to `storage.ts`:

```typescript
export async function getRegisteredGmail(): Promise<string | null> {
  const storage = await getStorage()
  const result = await storage.get(STORAGE_KEYS.REGISTERED_GMAIL)
  return result[STORAGE_KEYS.REGISTERED_GMAIL] ?? null
}

export async function saveRegisteredGmail(email: string): Promise<void> {
  if (!email.endsWith('@gmail.com')) {
    throw new Error('Only Gmail addresses are supported')
  }
  const storage = await getStorage()
  await storage.set({ [STORAGE_KEYS.REGISTERED_GMAIL]: email })
}
```

## 5. Popup Integration

### 5.1 Master Toggle Modification

Modify `popup.ts` master toggle handler:

```typescript
masterToggle.addEventListener('change', async (e) => {
  const willBeEnabled = masterToggle.checked
  
  if (!willBeEnabled) {
    // User is trying to DISABLE - show challenge
    e.preventDefault()
    masterToggle.checked = true  // Keep it on until challenge completes
    
    const { ChallengeModal } = await import('./disable-protection/challenge-modal')
    const modal = new ChallengeModal()
    
    modal.onComplete = async () => {
      // Challenge passed - actually disable
      const current = await getSettings()
      await saveSettings({ ...current, enabled: false })
      masterToggle.checked = false
    }
    
    modal.onCancel = () => {
      // User cancelled - keep enabled
      masterToggle.checked = true
    }
    
    await modal.open()
  } else {
    // User is ENABLING - allow immediately
    const current = await getSettings()
    await saveSettings({ ...current, enabled: true })
  }
})
```

### 5.2 Settings Panel Addition

Add Gmail registration section to popup.html settings panel:

```html
<div class="settings-section">
  <h3>Gmail for Verification</h3>
  <p class="hint">Required for disabling the extension</p>
  <input 
    type="email" 
    id="gmail-input" 
    placeholder="your.email@gmail.com"
    aria-label="Gmail address"
  />
  <button id="save-gmail-btn">Save Gmail</button>
  <div id="gmail-status" role="alert"></div>
</div>
```

Add handler in `popup.ts`:

```typescript
const gmailInput = document.getElementById('gmail-input') as HTMLInputElement
const saveGmailBtn = document.getElementById('save-gmail-btn')!
const gmailStatus = document.getElementById('gmail-status')!

async function loadGmail(): Promise<void> {
  const email = await getRegisteredGmail()
  if (email) {
    gmailInput.value = email
    gmailStatus.textContent = '✅ Gmail registered'
    gmailStatus.style.color = '#22c55e'
  }
}

saveGmailBtn.addEventListener('click', async () => {
  const email = gmailInput.value.trim()
  
  if (!email.endsWith('@gmail.com')) {
    gmailStatus.textContent = '❌ Only Gmail addresses are supported'
    gmailStatus.style.color = '#ef4444'
    return
  }
  
  try {
    await saveRegisteredGmail(email)
    gmailStatus.textContent = '✅ Gmail saved successfully!'
    gmailStatus.style.color = '#22c55e'
  } catch (error) {
    gmailStatus.textContent = `❌ ${error.message}`
    gmailStatus.style.color = '#ef4444'
  }
})
```


## 6. Email Service Configuration

### 6.1 EmailJS Setup

**Service**: EmailJS (https://www.emailjs.com/)
- Free tier: 200 emails/month
- No backend required
- Browser-based API

**Configuration Steps**:
1. Create EmailJS account
2. Create email service (Gmail SMTP)
3. Create email template with variables: `{{to_email}}`, `{{otp_code}}`, `{{expiry_minutes}}`
4. Store service_id, template_id, and public_key in extension storage

**Email Template**:
```
Subject: Social Detox - Verification Code

Hi there,

Your verification code to disable Social Detox is:

{{otp_code}}

This code will expire in {{expiry_minutes}} minutes.

If you didn't request this code, you can safely ignore this email.

Stay focused!
- Social Detox Team
```

### 6.2 Configuration UI

Add to settings panel in popup.html:

```html
<div class="settings-section">
  <h3>Email Service Configuration</h3>
  <p class="hint">Required for OTP delivery (EmailJS credentials)</p>
  <input type="text" id="emailjs-service-id" placeholder="Service ID" />
  <input type="text" id="emailjs-template-id" placeholder="Template ID" />
  <input type="text" id="emailjs-public-key" placeholder="Public Key" />
  <button id="save-email-config-btn">Save Configuration</button>
  <div id="email-config-status" role="alert"></div>
</div>
```

## 7. Cat Character Integration

### 7.1 Message Mapping

```typescript
const CAT_MESSAGES: Record<number, string> = {
  1: "Let's take a deep breath together. You've got this! 🐱",
  2: "I'll miss you... but I understand if you need to go. Can you tell me why? 😿",
  3: "Are you sure about this? Prove you're thinking clearly! 🤔",
  4: "This is your last chance to reconsider. I believe in you! 💪"
}
```

### 7.2 Rendering

Reuse existing cat rendering system from `cat3d.ts` or `cat-realistic.ts`:

```typescript
import { renderCat } from '../cat3d'

function renderCatCharacter(step: number): HTMLElement {
  const container = document.createElement('div')
  container.className = 'cat-character'
  
  const catCanvas = renderCat('tabby')  // Use user's preferred variant
  container.appendChild(catCanvas)
  
  const message = document.createElement('p')
  message.className = 'cat-message'
  message.textContent = CAT_MESSAGES[step]
  container.appendChild(message)
  
  return container
}
```

## 8. Styling

### 8.1 Modal Styles

Create `disable-protection/styles.css`:

```css
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 16px;
  padding: 32px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.progress-indicator {
  text-align: center;
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 16px;
  font-weight: 600;
}

.cat-character {
  text-align: center;
  margin-bottom: 24px;
}

.cat-message {
  font-size: 16px;
  color: #374151;
  margin-top: 12px;
  font-weight: 500;
}

.step-container {
  margin-bottom: 24px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.cancel-btn {
  padding: 10px 20px;
  background: #f3f4f6;
  color: #374151;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.cancel-btn:hover {
  background: #e5e7eb;
}

.next-btn {
  padding: 10px 20px;
  background: #8b5cf6;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.next-btn:disabled {
  background: #d1d5db;
  cursor: not-allowed;
}

.next-btn:not(:disabled):hover {
  background: #7c3aed;
}
```


### 8.2 Step-Specific Styles

```css
/* Breathing Step */
.breathing-animation {
  width: 200px;
  height: 200px;
  margin: 0 auto;
  position: relative;
}

.breathing-circle {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  animation: breathe 10s infinite;
}

@keyframes breathe {
  0%, 100% { transform: scale(1); opacity: 0.8; }
  40% { transform: scale(1.5); opacity: 1; }
  50% { transform: scale(1.5); opacity: 1; }
}

.timer {
  text-align: center;
  font-size: 18px;
  color: #374151;
  margin-top: 16px;
}

.timer .seconds {
  font-weight: 700;
  color: #8b5cf6;
  font-size: 24px;
}

/* Reason Step */
.reason-step textarea {
  width: 100%;
  padding: 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  min-height: 100px;
}

.reason-step textarea:focus {
  outline: none;
  border-color: #8b5cf6;
}

.char-counter {
  text-align: right;
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

.char-counter.valid {
  color: #22c55e;
  font-weight: 600;
}

/* Math Step */
.math-problem {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-size: 32px;
  font-weight: 700;
  margin: 24px 0;
}

.math-problem input {
  width: 100px;
  padding: 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 32px;
  font-weight: 700;
  text-align: center;
}

.math-problem input:focus {
  outline: none;
  border-color: #8b5cf6;
}

.error-message {
  color: #ef4444;
  font-size: 14px;
  text-align: center;
  margin-top: 8px;
}

.success-message {
  color: #22c55e;
  font-size: 14px;
  text-align: center;
  margin-top: 8px;
  font-weight: 600;
}

/* OTP Step */
.otp-step {
  text-align: center;
}

.expiry-notice {
  font-size: 12px;
  color: #f59e0b;
  margin-bottom: 16px;
}

#otp-input {
  width: 200px;
  padding: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 28px;
  font-weight: 700;
  text-align: center;
  letter-spacing: 8px;
  font-family: 'Courier New', monospace;
}

#otp-input:focus {
  outline: none;
  border-color: #8b5cf6;
}

.status-message {
  margin-top: 12px;
  font-size: 14px;
}

.status-message.error {
  color: #ef4444;
}

.status-message.success {
  color: #22c55e;
  font-weight: 600;
}

.status-message.info {
  color: #3b82f6;
}

.resend-btn {
  margin-top: 16px;
  padding: 8px 16px;
  background: transparent;
  color: #8b5cf6;
  border: 1px solid #8b5cf6;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.resend-btn:hover {
  background: #f5f3ff;
}
```

## 9. Security Considerations

### 9.1 OTP Security

- **Temporary Storage**: OTPs stored in `browser.storage.local` (not synced)
- **Expiration**: Automatic 5-minute expiry enforced on both generation and verification
- **Single Use**: OTP cleared immediately after successful verification
- **Rate Limiting**: Maximum 5 OTP requests per hour per user
- **No Logging**: OTP codes never logged to console or analytics

### 9.2 Email Privacy

- **Masking**: Email addresses displayed as `ab***c@gmail.com` in UI
- **Validation**: Only @gmail.com addresses accepted
- **No Storage of Credentials**: EmailJS public key used (no private credentials in extension)

### 9.3 Session Security

- **Timeout**: Challenge sessions expire after 10 minutes
- **Cleanup**: Sessions cleared on completion or cancellation
- **No Sensitive Data**: Session only stores step progress, not OTP or email


## 10. Error Handling

### 10.1 Error Scenarios

| Scenario | Detection | User Feedback | Recovery |
|----------|-----------|---------------|----------|
| No Gmail registered | Check on Step 4 entry | "Please register your Gmail in Settings first" | Link to settings |
| Email send failure | EmailJS API error | "Failed to send email. Check connection." | Resend button |
| OTP expired | Timestamp check | "Code expired. Request a new one." | Resend button |
| Incorrect OTP | Code mismatch | "Incorrect code. Try again." | Allow retry |
| Rate limit exceeded | Attempt counter | "Too many attempts. Try in X minutes." | Display countdown |
| Network error | Fetch failure | "Network error. Check your connection." | Retry option |
| Session expired | Timestamp check | "Session expired. Starting over." | Restart from Step 1 |

### 10.2 Error Logging

```typescript
function logError(context: string, error: Error): void {
  console.error(`[DisableProtection:${context}]`, {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  })
}
```

## 11. Accessibility Implementation

### 11.1 Keyboard Navigation

```typescript
class ChallengeModal {
  private setupKeyboardHandlers(): void {
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return
      
      switch (e.key) {
        case 'Escape':
          this.cancel()
          break
        case 'Enter':
          if (this.isNextButtonEnabled()) {
            this.advanceStep()
          }
          break
        case 'Tab':
          this.handleTabNavigation(e)
          break
      }
    })
  }
  
  private handleTabNavigation(e: KeyboardEvent): void {
    const focusableElements = this.modalElement.querySelectorAll(
      'button, input, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0] as HTMLElement
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement
    
    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault()
      lastElement.focus()
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault()
      firstElement.focus()
    }
  }
}
```

### 11.2 ARIA Attributes

```typescript
function createModalStructure(): HTMLElement {
  const modal = document.createElement('div')
  modal.setAttribute('role', 'dialog')
  modal.setAttribute('aria-modal', 'true')
  modal.setAttribute('aria-labelledby', 'modal-title')
  modal.setAttribute('aria-describedby', 'modal-description')
  
  // ... rest of modal structure
  
  return modal
}
```

### 11.3 Screen Reader Announcements

```typescript
function announceStepChange(step: number): void {
  const announcement = document.createElement('div')
  announcement.setAttribute('role', 'status')
  announcement.setAttribute('aria-live', 'polite')
  announcement.className = 'sr-only'
  announcement.textContent = `Step ${step} of 4. ${getStepDescription(step)}`
  
  document.body.appendChild(announcement)
  setTimeout(() => announcement.remove(), 1000)
}

function getStepDescription(step: number): string {
  const descriptions = {
    1: 'Breathing exercise. Please wait 30 seconds.',
    2: 'Please enter your reason for disabling, minimum 20 characters.',
    3: 'Please solve the math problem to continue.',
    4: 'Please enter the 6-digit verification code sent to your email.'
  }
  return descriptions[step]
}
```

## 12. Testing Strategy

### 12.1 Unit Tests

**Files to test**:
- `otp-service.ts`: OTP generation, validation, expiration, rate limiting
- `challenge-session.ts`: Session save/load/clear, expiration
- `math-step.ts`: Problem generation, answer validation
- `reason-step.ts`: Character counting, validation

**Example test**:
```typescript
describe('OTPService', () => {
  it('should generate 6-digit codes', () => {
    const code = OTPService.generate()
    expect(code).toMatch(/^\d{6}$/)
  })
  
  it('should reject expired OTPs', async () => {
    // Mock storage with expired OTP
    const expiredOTP = {
      code: '123456',
      createdAt: Date.now() - 10 * 60 * 1000,
      expiresAt: Date.now() - 5 * 60 * 1000,
      attemptsRemaining: 5
    }
    await browser.storage.local.set({ otpData: expiredOTP })
    
    const result = await OTPService.verify('123456')
    expect(result.valid).toBe(false)
    expect(result.error).toContain('expired')
  })
})
```

### 12.2 Integration Tests

**Scenarios**:
1. Complete full challenge flow (all 4 steps)
2. Cancel at each step and verify state cleanup
3. Close modal mid-challenge and resume
4. Session expiration after 10 minutes
5. OTP expiration after 5 minutes
6. Rate limiting after 5 attempts
7. Email send failure and retry

### 12.3 Manual Testing Checklist

- [ ] Master toggle intercepts disable attempt
- [ ] Breathing animation runs for 30 seconds
- [ ] Next button disabled until breathing completes
- [ ] Reason input requires 20+ characters
- [ ] Character counter updates in real-time
- [ ] Math problem generates correctly
- [ ] Incorrect answer generates new problem
- [ ] OTP sent to registered Gmail
- [ ] OTP verification works with correct code
- [ ] OTP verification fails with incorrect code
- [ ] Resend button generates new OTP
- [ ] Cancel button works at all steps
- [ ] Session persists after modal close
- [ ] Session expires after 10 minutes
- [ ] Extension disables after challenge completion
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] Screen reader announces step changes
- [ ] Focus management works correctly


## 13. Performance Considerations

### 13.1 Lazy Loading

Challenge modal components loaded only when needed:

```typescript
// In popup.ts
masterToggle.addEventListener('change', async (e) => {
  if (!willBeEnabled) {
    // Lazy load challenge modal
    const { ChallengeModal } = await import('./disable-protection/challenge-modal')
    // ... rest of handler
  }
})
```

### 13.2 Memory Management

- Clear intervals/timeouts on step transitions
- Remove event listeners when modal closes
- Clean up DOM elements after modal dismissal

```typescript
class ChallengeModal {
  private cleanup(): void {
    // Clear timers
    if (this.breathingTimer) clearInterval(this.breathingTimer)
    
    // Remove event listeners
    this.removeEventListeners()
    
    // Remove DOM element
    this.modalElement?.remove()
    
    // Clear references
    this.currentStep = null
    this.modalElement = null
  }
}
```

### 13.3 Storage Optimization

- Use `browser.storage.local` for temporary data (not synced)
- Automatic cleanup of expired OTPs and sessions
- Minimal data stored (only essential state)

## 14. Future Enhancements

### 14.1 Phase 2 Features

1. **Alternative Verification Methods**
   - SMS OTP (requires backend service)
   - Authenticator app integration (TOTP)
   - Security questions

2. **Customizable Challenge**
   - User-configurable step order
   - Optional steps (e.g., skip breathing if already calm)
   - Difficulty levels for math problems

3. **Analytics**
   - Track challenge completion rates
   - Identify which steps cause most cancellations
   - A/B test different cat messages

4. **Social Features**
   - Share challenge completion with accountability partner
   - Leaderboard for longest streak without disabling

### 14.2 Technical Debt

- Consider moving email service to backend for better security
- Implement proper email template system (not hardcoded)
- Add comprehensive error tracking (Sentry integration)
- Optimize cat character rendering performance

## 15. Dependencies

### 15.1 External Services

- **EmailJS**: Email delivery service
  - Free tier: 200 emails/month
  - Fallback: SendGrid, Mailgun, or custom SMTP

### 15.2 Browser APIs

- `browser.storage.local`: Temporary data storage
- `browser.storage.sync`: Settings synchronization
- `fetch`: Email API requests

### 15.3 Internal Dependencies

- `storage.ts`: Settings and data persistence
- `types.ts`: Type definitions
- `cat3d.ts` or `cat-realistic.ts`: Cat character rendering
- `popup.ts`: Master toggle integration

## 16. Deployment Checklist

- [ ] EmailJS account created and configured
- [ ] Email template created with OTP variables
- [ ] Service credentials stored in extension
- [ ] Gmail registration UI added to settings
- [ ] Master toggle handler updated
- [ ] All step components implemented
- [ ] Styles added and tested
- [ ] Accessibility features verified
- [ ] Unit tests written and passing
- [ ] Integration tests completed
- [ ] Manual testing checklist completed
- [ ] Error handling tested
- [ ] Rate limiting verified
- [ ] Session persistence tested
- [ ] Documentation updated
- [ ] User guide created

## 17. Rollout Strategy

### 17.1 Phased Rollout

1. **Phase 1: Beta Testing** (Week 1-2)
   - Enable for 10% of users
   - Monitor error rates and completion rates
   - Gather user feedback

2. **Phase 2: Gradual Rollout** (Week 3-4)
   - Increase to 50% of users
   - Monitor email delivery success rates
   - Adjust rate limits if needed

3. **Phase 3: Full Rollout** (Week 5)
   - Enable for 100% of users
   - Continue monitoring metrics

### 17.2 Success Metrics

- **Challenge Completion Rate**: % of users who complete all 4 steps
- **Cancellation Rate**: % of users who cancel at each step
- **Email Delivery Success**: % of OTPs successfully delivered
- **Session Resume Rate**: % of users who resume after closing modal
- **Average Completion Time**: Time from start to finish
- **Disable Frequency**: How often users attempt to disable

### 17.3 Rollback Plan

If critical issues arise:
1. Add feature flag to disable challenge
2. Revert to direct toggle behavior
3. Fix issues in development
4. Re-deploy with fixes

## 18. Documentation

### 18.1 User Documentation

Create user guide explaining:
- Why the challenge exists (prevent impulsive decisions)
- How to register Gmail for OTP
- What to expect at each step
- How to configure EmailJS (for advanced users)
- Troubleshooting common issues

### 18.2 Developer Documentation

Document:
- Architecture overview
- Component responsibilities
- Storage schema
- Email service integration
- Testing procedures
- Deployment process

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Status**: Ready for Implementation
