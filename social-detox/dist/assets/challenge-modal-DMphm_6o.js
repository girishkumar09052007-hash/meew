import{b as o,m as w,l as S}from"./storage-B0gVXJNV.js";const c=class c{constructor(){this.remainingSeconds=30,this.intervalId=null,this.container=null,this.timerElement=null}injectStyles(){if(c.stylesInjected)return;const e=document.createElement("style");e.textContent=`
      .breathing-step {
        text-align: center;
        padding: 20px;
      }

      .breathing-step h2 {
        font-size: 24px;
        font-weight: 600;
        color: #374151;
        margin-bottom: 32px;
      }

      .breathing-animation {
        width: 200px;
        height: 200px;
        margin: 0 auto 32px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .breathing-circle {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        animation: breathe 10s infinite ease-in-out;
        box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
      }

      @keyframes breathe {
        0% {
          transform: scale(1);
          opacity: 0.8;
        }
        40% {
          transform: scale(1.5);
          opacity: 1;
        }
        60% {
          transform: scale(1.5);
          opacity: 1;
        }
        100% {
          transform: scale(1);
          opacity: 0.8;
        }
      }

      .timer {
        text-align: center;
        font-size: 18px;
        color: #374151;
        margin-top: 16px;
        font-weight: 500;
      }

      .timer .seconds {
        font-weight: 700;
        color: #8b5cf6;
        font-size: 32px;
        display: inline-block;
        min-width: 50px;
        text-align: center;
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border-width: 0;
      }

      @media (max-width: 480px) {
        .breathing-animation {
          width: 150px;
          height: 150px;
        }
        
        .breathing-step h2 {
          font-size: 20px;
        }
        
        .timer {
          font-size: 16px;
        }
        
        .timer .seconds {
          font-size: 28px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .breathing-circle {
          animation: breathe-reduced 10s infinite ease-in-out;
        }
        
        @keyframes breathe-reduced {
          0%, 100% {
            opacity: 0.8;
          }
          40%, 60% {
            opacity: 1;
          }
        }
      }
    `,document.head.appendChild(e),c.stylesInjected=!0}render(){return this.injectStyles(),this.container=document.createElement("div"),this.container.className="breathing-step",this.container.innerHTML=`
      <h2>Take a moment to breathe</h2>
      <div class="breathing-animation" aria-hidden="true">
        <div class="breathing-circle"></div>
      </div>
      <div class="timer" aria-live="polite">
        <span class="seconds">${this.remainingSeconds}</span> seconds remaining
      </div>
      <p class="sr-only">A 30-second breathing exercise is in progress. Please wait for the timer to complete.</p>
    `,this.timerElement=this.container.querySelector(".timer"),this.container}start(e){this.stop(),this.intervalId=window.setInterval(()=>{this.remainingSeconds--,this.updateTimer(),this.remainingSeconds===0&&(this.stop(),e())},1e3)}stop(){this.intervalId!==null&&(clearInterval(this.intervalId),this.intervalId=null)}updateTimer(){if(!this.timerElement)return;const e=this.timerElement.querySelector(".seconds");e&&(e.textContent=this.remainingSeconds.toString())}destroy(){this.stop(),this.container=null,this.timerElement=null}};c.stylesInjected=!1;let f=c;class C{constructor(){this.textarea=null,this.charCounter=null,this.currentCharCount=null,this.container=null}render(){this.container=document.createElement("div"),this.container.className="reason-step";const e=document.createElement("h2");e.id="reason-step-heading",e.textContent="Why do you want to disable Social Detox?",this.container.appendChild(e);const t=document.createElement("p");return t.className="hint",t.textContent="Take a moment to reflect on your decision (minimum 20 characters)",this.container.appendChild(t),this.textarea=document.createElement("textarea"),this.textarea.id="reason-input",this.textarea.rows=4,this.textarea.placeholder="I want to disable because...",this.textarea.setAttribute("aria-label","Reason for disabling Social Detox"),this.textarea.setAttribute("aria-describedby","char-counter"),this.textarea.setAttribute("aria-required","true"),this.container.appendChild(this.textarea),this.charCounter=document.createElement("div"),this.charCounter.id="char-counter",this.charCounter.className="char-counter",this.charCounter.setAttribute("aria-live","polite"),this.charCounter.setAttribute("aria-atomic","true"),this.currentCharCount=document.createElement("span"),this.currentCharCount.className="current",this.currentCharCount.textContent="0",this.charCounter.appendChild(this.currentCharCount),this.charCounter.appendChild(document.createTextNode(" / 20 characters")),this.container.appendChild(this.charCounter),this.container}attachListeners(e){if(!this.container||!this.textarea||!this.charCounter||!this.currentCharCount){console.error("[ReasonStep] Container not rendered yet. Call render() first.");return}this.textarea.addEventListener("input",()=>{const t=this.textarea.value,n=t.length,i=n>=20;this.currentCharCount.textContent=n.toString(),i?this.charCounter.classList.add("valid"):this.charCounter.classList.remove("valid"),e(i,t)})}getValue(){var e;return((e=this.textarea)==null?void 0:e.value.trim())??""}setValue(e){this.textarea&&(this.textarea.value=e,this.textarea.dispatchEvent(new Event("input")))}}class E{constructor(){this.num1=0,this.num2=0,this.correctAnswer=0,this.input=null,this.errorEl=null,this.container=null}generateProblem(){this.num1=Math.floor(Math.random()*41)+10,this.num2=Math.floor(Math.random()*41)+10,this.correctAnswer=this.num1+this.num2}render(){this.generateProblem();const e=document.createElement("div");return e.className="math-step",e.innerHTML=`
      <h2 id="math-step-heading">Solve this problem to continue</h2>
      <p class="hint">This ensures you're making a deliberate decision</p>
      <div class="math-problem" role="group" aria-labelledby="math-step-heading" aria-label="Math problem: ${this.num1} plus ${this.num2}">
        <span class="number" aria-label="${this.num1}">${this.num1}</span>
        <span class="operator" aria-label="plus">+</span>
        <span class="number" aria-label="${this.num2}">${this.num2}</span>
        <span class="equals" aria-label="equals">=</span>
        <input 
          type="number" 
          id="math-answer" 
          placeholder="?" 
          aria-label="Your answer to ${this.num1} plus ${this.num2}"
          aria-describedby="math-error"
          aria-required="true"
        />
      </div>
      <div id="math-error" class="error-message" role="alert" aria-live="polite" aria-atomic="true"></div>
    `,this.container=e,e}attachListeners(e){if(this.input=document.getElementById("math-answer"),this.errorEl=document.getElementById("math-error"),!this.input||!this.errorEl){console.error("[MathStep] Failed to find input or error elements");return}this.input.addEventListener("input",()=>{const t=parseInt(this.input.value);!isNaN(t)&&t===this.correctAnswer&&(this.errorEl.textContent="✓ Correct!",this.errorEl.className="success-message",e())}),this.input.addEventListener("keypress",t=>{t.key==="Backspace"||t.key==="Delete"||t.key==="Tab"||t.key==="Escape"||t.key==="Enter"||/^\d$/.test(t.key)||t.preventDefault()})}validateAnswer(){if(!this.input)return console.error("[MathStep] Input element not found"),!1;const e=parseInt(this.input.value);return isNaN(e)?(this.showError("Please enter a number"),!1):e===this.correctAnswer?(this.showSuccess(),!0):(this.showError("✗ Incorrect. Try this new problem:"),this.regenerateProblem(),!1)}showError(e){this.errorEl&&(this.errorEl.textContent=e,this.errorEl.className="error-message")}showSuccess(){this.errorEl&&(this.errorEl.textContent="✓ Correct!",this.errorEl.className="success-message")}regenerateProblem(){if(!this.container){console.error("[MathStep] Container not found for regeneration");return}this.generateProblem();const e=this.container.querySelector(".math-problem");if(e){const t=e.querySelectorAll(".number");t.length>=2&&(t[0].textContent=this.num1.toString(),t[0].setAttribute("aria-label",this.num1.toString()),t[1].textContent=this.num2.toString(),t[1].setAttribute("aria-label",this.num2.toString()))}this.input&&(this.input.value="",this.input.setAttribute("aria-label",`Your answer to ${this.num1} plus ${this.num2}`),this.input.focus())}getValue(){if(!this.input)return null;const e=parseInt(this.input.value);return isNaN(e)?null:e}}const h=class h{constructor(e){this.input=null,this.statusEl=null,this.resendBtn=null,this.container=null,this.email=e}injectStyles(){if(h.stylesInjected)return;const e=document.createElement("style");e.textContent=`
      .otp-step {
        text-align: center;
        padding: 20px;
      }

      .otp-step h2 {
        font-size: 24px;
        font-weight: 600;
        color: #374151;
        margin-bottom: 16px;
      }

      .otp-step .hint {
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 12px;
        line-height: 1.5;
      }

      .otp-step .hint strong {
        color: #374151;
        font-weight: 600;
      }

      .expiry-notice {
        font-size: 12px;
        color: #f59e0b;
        margin-bottom: 20px;
        font-weight: 500;
        background: #fffbeb;
        padding: 8px 12px;
        border-radius: 6px;
        display: inline-block;
      }

      #otp-input {
        width: 220px;
        padding: 16px;
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        font-size: 28px;
        font-weight: 700;
        text-align: center;
        letter-spacing: 8px;
        font-family: 'Courier New', monospace;
        transition: border-color 0.2s ease;
        margin-bottom: 12px;
      }

      #otp-input:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
      }

      #otp-input::placeholder {
        color: #d1d5db;
        letter-spacing: 4px;
      }

      .status-message {
        margin-top: 12px;
        font-size: 14px;
        min-height: 20px;
        font-weight: 500;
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
        padding: 10px 20px;
        background: transparent;
        color: #8b5cf6;
        border: 1px solid #8b5cf6;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 500;
        transition: all 0.2s ease;
      }

      .resend-btn:hover {
        background: #f5f3ff;
      }

      .resend-btn:active {
        transform: scale(0.98);
      }

      .resend-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      @media (max-width: 480px) {
        .otp-step h2 {
          font-size: 20px;
        }

        #otp-input {
          width: 180px;
          font-size: 24px;
          letter-spacing: 6px;
          padding: 12px;
        }

        .otp-step .hint {
          font-size: 13px;
        }
      }
    `,document.head.appendChild(e),h.stylesInjected=!0}render(){this.injectStyles();const e=this.maskEmail(this.email);this.container=document.createElement("div"),this.container.className="otp-step";const t=document.createElement("h2");t.textContent="Final Verification",this.container.appendChild(t);const n=document.createElement("p");n.className="hint",n.innerHTML=`We've sent a 6-digit code to <strong>${e}</strong>`,this.container.appendChild(n);const i=document.createElement("p");return i.className="expiry-notice",i.textContent="⏱ Code expires in 5 minutes",this.container.appendChild(i),this.input=document.createElement("input"),this.input.type="text",this.input.id="otp-input",this.input.maxLength=6,this.input.pattern="[0-9]{6}",this.input.placeholder="000000",this.input.setAttribute("aria-label","Enter 6-digit verification code"),this.input.setAttribute("aria-describedby","otp-status"),this.input.setAttribute("inputmode","numeric"),this.input.setAttribute("autocomplete","one-time-code"),this.container.appendChild(this.input),this.statusEl=document.createElement("div"),this.statusEl.id="otp-status",this.statusEl.className="status-message",this.statusEl.setAttribute("role","alert"),this.statusEl.setAttribute("aria-live","polite"),this.statusEl.setAttribute("aria-atomic","true"),this.container.appendChild(this.statusEl),this.resendBtn=document.createElement("button"),this.resendBtn.id="resend-otp",this.resendBtn.className="resend-btn",this.resendBtn.type="button",this.resendBtn.textContent="Resend Code",this.container.appendChild(this.resendBtn),this.container}attachListeners(e,t){if(!this.input||!this.resendBtn){console.error("[OTPStep] Elements not found. Call render() first.");return}this.input.addEventListener("input",n=>{const i=n.target;let s=i.value;s=s.replace(/\D/g,""),i.value=s,s.length===6&&/^\d{6}$/.test(s)&&e(s)}),this.input.addEventListener("paste",n=>{var r;n.preventDefault();const s=(((r=n.clipboardData)==null?void 0:r.getData("text"))||"").replace(/\D/g,"").slice(0,6);this.input&&(this.input.value=s,this.input.dispatchEvent(new Event("input")))}),this.resendBtn.addEventListener("click",()=>{this.resendBtn.disabled=!0,this.statusEl.textContent="Sending new code...",this.statusEl.className="status-message info",this.input&&(this.input.value=""),t(),setTimeout(()=>{this.resendBtn&&(this.resendBtn.disabled=!1)},3e3)})}showError(e){this.statusEl&&(this.statusEl.textContent=e,this.statusEl.className="status-message error")}showSuccess(){this.statusEl&&(this.statusEl.textContent="✓ Code verified!",this.statusEl.className="status-message success")}showInfo(e){this.statusEl&&(this.statusEl.textContent=e,this.statusEl.className="status-message info")}clearStatus(){this.statusEl&&(this.statusEl.textContent="",this.statusEl.className="status-message")}getValue(){var e;return((e=this.input)==null?void 0:e.value.trim())??""}clearInput(){this.input&&(this.input.value="")}focus(){this.input&&this.input.focus()}maskEmail(e){const[t,n]=e.split("@");return!t||!n?e:t.length<=3?`${t[0]}***@${n}`:`${t.slice(0,2)+"***"+t.slice(-1)}@${n}`}destroy(){this.input=null,this.statusEl=null,this.resendBtn=null,this.container=null}};h.stylesInjected=!1;let b=h;const d="otpData",p="otpRateLimit",T=5*60*1e3,g=5,A=60*60*1e3;class l{static generate(){return Math.floor(1e5+Math.random()*9e5).toString()}static async sendOTP(e){console.log("[OTPService] Attempting to send OTP to:",e.replace(/(.{2}).*(@.*)/,"$1***$2"));const t=this.generate(),n=Date.now();console.log("[OTPService] Generated OTP code (length:",t.length,")");const i={code:t,createdAt:n,expiresAt:n+T,attemptsRemaining:g-1};try{await o.storage.local.set({[d]:i}),console.log("[OTPService] OTP stored with expiration:",new Date(i.expiresAt).toISOString())}catch(s){return console.error("[OTPService] Failed to store OTP:",s),{success:!1,error:"Failed to store verification code. Please try again."}}try{return await this.sendEmail(e,t),console.log("[OTPService] Email sent successfully"),{success:!0}}catch(s){console.error("[OTPService] Email send failed:",s);let r="Failed to send email. Please check your connection and try again.";return s instanceof Error&&(s.message.includes("not configured")?r="Email service not configured. Please configure EmailJS settings.":s.message.includes("Network")||s.message.includes("fetch")?r="Network error. Please check your internet connection and try again.":s.message.includes("401")||s.message.includes("403")?r="Email service authentication failed. Please check your EmailJS configuration.":s.message.includes("429")&&(r="Email service rate limit exceeded. Please try again later.")),{success:!1,error:r}}}static async verify(e){console.log("[OTPService] Verifying OTP code");const n=(await o.storage.local.get(d))[d];if(!n)return console.warn("[OTPService] No OTP data found in storage"),{valid:!1,error:"No verification code found. Please request a new one."};const i=Date.now(),s=n.expiresAt-i;return i>n.expiresAt?(console.warn("[OTPService] OTP expired"),await this.clear(),{valid:!1,error:"Code expired. Please request a new one."}):(console.log("[OTPService] OTP expires in",Math.floor(s/1e3),"seconds"),e!==n.code?(console.warn("[OTPService] Incorrect OTP code entered"),{valid:!1,error:"Incorrect code. Please try again."}):(console.log("[OTPService] OTP verified successfully"),await this.clear(),{valid:!0}))}static async clear(){console.log("[OTPService] Clearing OTP data"),await o.storage.local.remove(d)}static async checkRateLimit(){const t=(await o.storage.local.get(p))[p],n=Date.now();if(!t||n>t.resetAt)return console.log("[OTPService] Rate limit window reset"),await o.storage.local.set({[p]:{attempts:1,resetAt:n+A}}),{allowed:!0};if(t.attempts>=g){const i=Math.ceil((t.resetAt-n)/6e4);return console.warn("[OTPService] Rate limit exceeded. Attempts:",t.attempts,"Reset in:",i,"minutes"),{allowed:!1,minutesUntilReset:i}}return console.log("[OTPService] Rate limit check passed. Attempts:",t.attempts+1,"/",g),await o.storage.local.set({[p]:{...t,attempts:t.attempts+1}}),{allowed:!0}}static async sendEmail(e,t){console.log("[OTPService] Fetching email service settings");const n=await this.getEmailSettings();if(console.log("[OTPService] Email settings retrieved:",{hasServiceId:!!n.serviceId,hasTemplateId:!!n.templateId,hasPublicKey:!!n.publicKey,serviceId:n.serviceId,templateId:n.templateId,publicKey:n.publicKey?n.publicKey.substring(0,5)+"***":"none"}),!n.serviceId||!n.templateId||!n.publicKey){const s="Email service not configured. Please configure EmailJS settings.";throw console.error("[OTPService]",s),new Error(s)}const i={to_email:e,otp_code:t,expiry_minutes:"5"};console.log("[OTPService] Sending email via EmailJS API with params:",{service_id:n.serviceId,template_id:n.templateId,user_id:n.publicKey.substring(0,5)+"***",to_email:e.replace(/(.{2}).*(@.*)/,"$1***$2")});try{const s=await fetch("https://api.emailjs.com/api/v1.0/email/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({service_id:n.serviceId,template_id:n.templateId,user_id:n.publicKey,template_params:i})});if(console.log("[OTPService] EmailJS API response status:",s.status),!s.ok){const r=await s.text().catch(()=>"Unknown error");throw console.error("[OTPService] EmailJS API error:",s.status,r),new Error(`EmailJS error: ${s.status} - ${r}`)}console.log("[OTPService] EmailJS API responded successfully")}catch(s){throw console.error("[OTPService] Email send error details:",s),s instanceof TypeError&&s.message.includes("fetch")?(console.error("[OTPService] Network error during email send:",s),new Error("Network error. Please check your internet connection.")):s}}static async getEmailSettings(){try{const e=await w();return e?(console.log("[OTPService] Found email config from storage module"),e):(console.warn("[OTPService] No email config found in storage"),{serviceId:"",templateId:"",publicKey:""})}catch(e){return console.error("[OTPService] Error reading email config:",e),{serviceId:"",templateId:"",publicKey:""}}}}const u="challengeSession",P=10*60*1e3;async function x(a){try{const e=await y(),t=Date.now(),n={startedAt:(e==null?void 0:e.startedAt)??t,currentStep:a.currentStep??(e==null?void 0:e.currentStep)??1,completedSteps:a.completedSteps??(e==null?void 0:e.completedSteps)??[],reasonText:a.reasonText??(e==null?void 0:e.reasonText),expiresAt:(e==null?void 0:e.expiresAt)??t+P};console.log("[ChallengeSession] Saving session:",{currentStep:n.currentStep,completedSteps:n.completedSteps,expiresAt:new Date(n.expiresAt).toISOString()}),await o.storage.local.set({[u]:n})}catch(e){throw console.error("[ChallengeSession] Failed to save session:",e),e}}async function y(){try{const e=(await o.storage.local.get(u))[u];if(!e)return console.log("[ChallengeSession] No session found in storage"),null;if(!I(e))return console.warn("[ChallengeSession] Invalid session structure, clearing"),await m(),null;const t=Date.now(),n=e.expiresAt-t;return t>e.expiresAt?(console.log("[ChallengeSession] Session expired, clearing"),await m(),null):(console.log("[ChallengeSession] Loaded session:",{currentStep:e.currentStep,completedSteps:e.completedSteps,timeRemaining:Math.floor(n/1e3)+"s"}),e)}catch(a){return console.error("[ChallengeSession] Failed to load session:",a),null}}async function m(){try{console.log("[ChallengeSession] Clearing session"),await o.storage.local.remove(u)}catch(a){throw console.error("[ChallengeSession] Failed to clear session:",a),a}}function I(a){return!(!a||typeof a!="object"||typeof a.startedAt!="number"||a.startedAt<=0||typeof a.expiresAt!="number"||a.expiresAt<=0||![1,2,3,4].includes(a.currentStep)||!Array.isArray(a.completedSteps)||!a.completedSteps.every(e=>[1,2,3,4].includes(e))||a.reasonText!==void 0&&typeof a.reasonText!="string")}async function M(a){console.log("[ChallengeSession] Updating current step to:",a),await x({currentStep:a})}async function O(a){const e=await y(),t=(e==null?void 0:e.completedSteps)??[];t.includes(a)?console.log("[ChallengeSession] Step",a,"already marked as completed"):(console.log("[ChallengeSession] Marking step",a,"as completed"),t.push(a),await x({completedSteps:t}))}const v={1:"Let's take a deep breath together. You've got this! 🐱",2:"I'll miss you... but I understand if you need to go. Can you tell me why? 😿",3:"Are you sure about this? Prove you're thinking clearly! 🤔",4:"One last thing... I sent a code to your email. Enter it to proceed. 📧"};class N{constructor(){this.overlay=null,this.modalContent=null,this.stepContainer=null,this.progressIndicator=null,this.catMessage=null,this.cancelBtn=null,this.nextBtn=null,this.srAnnouncement=null,this.breathingStep=null,this.reasonStep=null,this.mathStep=null,this.otpStep=null,this.onComplete=null,this.onCancel=null,this.focusableElements=[],this.firstFocusableElement=null,this.lastFocusableElement=null,this.state={isOpen:!1,currentStep:1,stepData:{breathingComplete:!1,reasonText:"",mathAnswer:null,otpEntered:""}}}async open(){if(console.log("[ChallengeModal] Opening challenge modal"),!await S()){console.error("[ChallengeModal] Gmail not registered"),alert(`Gmail Not Registered

You need to register your Gmail address in the extension settings before you can disable protection.`);return}console.log("[ChallengeModal] Gmail registered, proceeding with modal creation");const t=await y();t?(console.log("[ChallengeModal] Resuming session from step",t.currentStep),this.state.currentStep=t.currentStep,t.reasonText&&(this.state.stepData.reasonText=t.reasonText)):console.log("[ChallengeModal] Starting new challenge session"),this.createModal(),this.state.isOpen=!0,console.log("[ChallengeModal] Modal created, displaying step",this.state.currentStep),await this.displayStep(this.state.currentStep),this.setupFocusTrap(),this.firstFocusableElement&&this.firstFocusableElement.focus(),console.log("[ChallengeModal] Modal fully initialized")}close(){this.overlay&&this.overlay.parentNode&&this.overlay.parentNode.removeChild(this.overlay),this.state.isOpen=!1,this.cleanup()}async cancel(){console.log("[ChallengeModal] Challenge cancelled by user"),await m(),await l.clear(),this.close(),this.onCancel&&this.onCancel()}async advanceStep(){const e=this.state.currentStep;if(console.log("[ChallengeModal] Attempting to advance from step",e),!await this.validateCurrentStep()){console.warn("[ChallengeModal] Step validation failed, cannot advance");return}if(console.log("[ChallengeModal] Step",e,"validated successfully"),await O(e),e<4){const t=e+1;this.state.currentStep=t,await M(t),console.log("[ChallengeModal] Advanced to step",t),await this.displayStep(t)}else console.log("[ChallengeModal] All steps completed, finishing challenge"),await this.completeChallenge()}async completeChallenge(){console.log("[ChallengeModal] Challenge completed successfully"),await m(),await l.clear(),this.close(),this.onComplete&&this.onComplete()}createModal(){this.overlay=document.createElement("div"),this.overlay.id="challenge-modal",this.overlay.className="modal-overlay",this.overlay.setAttribute("role","dialog"),this.overlay.setAttribute("aria-modal","true"),this.overlay.setAttribute("aria-labelledby","modal-title"),this.overlay.setAttribute("aria-describedby","modal-description"),this.modalContent=document.createElement("div"),this.modalContent.className="modal-content";const e=document.createElement("h1");e.id="modal-title",e.className="sr-only",e.textContent="Disable Protection Challenge",this.modalContent.appendChild(e);const t=document.createElement("p");t.id="modal-description",t.className="sr-only",t.textContent="Complete all four steps to disable the Social Detox extension. Press Escape to cancel at any time.",this.modalContent.appendChild(t),this.progressIndicator=document.createElement("div"),this.progressIndicator.className="progress-indicator",this.progressIndicator.setAttribute("aria-live","polite"),this.progressIndicator.setAttribute("aria-atomic","true"),this.modalContent.appendChild(this.progressIndicator);const n=document.createElement("div");n.className="cat-character";const i=document.createElement("img");i.className="cat-image",i.src=o.runtime.getURL("icons/cat-animated.gif"),i.alt="Cute cat with big eyes",i.setAttribute("aria-hidden","true"),n.appendChild(i),this.catMessage=document.createElement("p"),this.catMessage.className="cat-message",n.appendChild(this.catMessage),this.modalContent.appendChild(n),this.srAnnouncement=document.createElement("div"),this.srAnnouncement.className="sr-only",this.srAnnouncement.setAttribute("role","status"),this.srAnnouncement.setAttribute("aria-live","assertive"),this.srAnnouncement.setAttribute("aria-atomic","true"),this.modalContent.appendChild(this.srAnnouncement),this.stepContainer=document.createElement("div"),this.stepContainer.className="step-container",this.stepContainer.setAttribute("role","region"),this.stepContainer.setAttribute("aria-live","polite"),this.stepContainer.setAttribute("aria-atomic","true"),this.stepContainer.setAttribute("aria-label","Challenge step content"),this.modalContent.appendChild(this.stepContainer);const s=document.createElement("div");s.className="modal-actions",this.cancelBtn=document.createElement("button"),this.cancelBtn.type="button",this.cancelBtn.className="cancel-btn",this.cancelBtn.textContent="Cancel",this.cancelBtn.setAttribute("aria-label","Cancel and keep extension enabled"),this.cancelBtn.addEventListener("click",()=>this.cancel()),s.appendChild(this.cancelBtn),this.nextBtn=document.createElement("button"),this.nextBtn.type="button",this.nextBtn.className="next-btn",this.nextBtn.textContent="Next",this.nextBtn.disabled=!0,this.nextBtn.addEventListener("click",()=>this.advanceStep()),s.appendChild(this.nextBtn),this.modalContent.appendChild(s),this.overlay.appendChild(this.modalContent),this.injectStyles();try{document.body.appendChild(this.overlay),console.log("[ChallengeModal] Modal overlay added to DOM")}catch(r){throw console.error("[ChallengeModal] Failed to add modal to DOM:",r),r}this.setupKeyboardHandlers()}async displayStep(e){if(!this.stepContainer||!this.progressIndicator||!this.catMessage||!this.nextBtn){console.error("[ChallengeModal] Modal elements not initialized");return}switch(this.progressIndicator.textContent=`Step ${e} of 4`,this.catMessage.textContent=v[e],this.announceStepChange(e),this.stepContainer.innerHTML="",this.nextBtn.disabled=!0,e){case 1:await this.displayBreathingStep();break;case 2:await this.displayReasonStep();break;case 3:await this.displayMathStep();break;case 4:await this.displayOTPStep();break}this.setupFocusTrap(),setTimeout(()=>{this.firstFocusableElement&&this.firstFocusableElement.focus()},100)}announceStepChange(e){if(!this.srAnnouncement)return;const n=`Now on step ${e} of 4: ${{1:"Breathing Exercise",2:"Reason Input",3:"Math Problem",4:"OTP Verification"}[e]}. ${v[e]}`;this.srAnnouncement.textContent="",setTimeout(()=>{this.srAnnouncement&&(this.srAnnouncement.textContent=n)},100)}async displayBreathingStep(){this.breathingStep=new f;const e=this.breathingStep.render();this.stepContainer.appendChild(e),this.nextBtn.textContent="Next",this.breathingStep.start(()=>{this.nextBtn.disabled=!1,this.state.stepData.breathingComplete=!0})}async displayReasonStep(){this.reasonStep=new C;const e=this.reasonStep.render();this.stepContainer.appendChild(e),this.nextBtn.textContent="Next",this.state.stepData.reasonText&&this.reasonStep.setValue(this.state.stepData.reasonText),this.reasonStep.attachListeners((t,n)=>{this.nextBtn.disabled=!t,this.state.stepData.reasonText=n,t&&x({reasonText:n})})}async displayMathStep(){this.mathStep=new E;const e=this.mathStep.render();this.stepContainer.appendChild(e),this.nextBtn.textContent="Next",this.mathStep.attachListeners(()=>{this.nextBtn.disabled=!1,this.state.stepData.mathAnswer=this.mathStep.getValue()})}async displayOTPStep(){const e=await S();if(!e){this.showGmailRegistrationError();return}try{const n=await l.sendOTP(e);if(!n.success){console.error("[ChallengeModal] Failed to send OTP:",n.error),this.showErrorInModal("Failed to Send OTP",n.error||"Could not send the verification code to your email. Please try again.","Retry",()=>this.displayOTPStep());return}console.log("[ChallengeModal] OTP sent to",this.maskEmail(e))}catch(n){console.error("[ChallengeModal] Failed to send OTP:",n),this.showErrorInModal("Failed to Send OTP","Could not send the verification code to your email. Please try again.","Retry",()=>this.displayOTPStep());return}this.otpStep=new b(e);const t=this.otpStep.render();this.stepContainer.appendChild(t),this.nextBtn.textContent="Disable Extension",this.otpStep.attachListeners(async n=>{const i=await l.verify(n);i.valid?(this.otpStep.showSuccess(),this.nextBtn.disabled=!1,this.state.stepData.otpEntered=n):(this.otpStep.showError(i.error||"Invalid code"),this.nextBtn.disabled=!0)},async()=>{this.otpStep.clearStatus();const n=await l.sendOTP(e);n.success?this.otpStep.showInfo("New code sent!"):this.otpStep.showError(n.error||"Failed to resend code")})}async validateCurrentStep(){var e;switch(this.state.currentStep){case 1:return this.state.stepData.breathingComplete;case 2:return this.state.stepData.reasonText.length>=20;case 3:return((e=this.mathStep)==null?void 0:e.validateAnswer())??!1;case 4:return await l.verify(this.state.stepData.otpEntered);default:return!1}}setupKeyboardHandlers(){if(!this.overlay)return;const e=t=>{if(t.key==="Escape"){t.preventDefault(),this.cancel();return}if(t.key==="Enter"){if(t.target.tagName==="TEXTAREA")return;if(this.nextBtn&&!this.nextBtn.disabled){t.preventDefault(),this.advanceStep();return}}t.key==="Tab"&&this.handleTabKey(t)};this.overlay.addEventListener("keydown",e)}handleTabKey(e){!this.firstFocusableElement||!this.lastFocusableElement||(e.shiftKey?document.activeElement===this.firstFocusableElement&&(e.preventDefault(),this.lastFocusableElement.focus()):document.activeElement===this.lastFocusableElement&&(e.preventDefault(),this.firstFocusableElement.focus()))}setupFocusTrap(){if(!this.modalContent)return;const e=["button:not([disabled])","input:not([disabled])","textarea:not([disabled])","select:not([disabled])","a[href]",'[tabindex]:not([tabindex="-1"])'];this.focusableElements=Array.from(this.modalContent.querySelectorAll(e.join(","))),this.focusableElements.length>0&&(this.firstFocusableElement=this.focusableElements[0],this.lastFocusableElement=this.focusableElements[this.focusableElements.length-1])}showErrorInModal(e,t,n,i){if(this.stepContainer&&(console.error(`[ChallengeModal] Error: ${e} - ${t}`),this.stepContainer.innerHTML=`
      <div class="error-container">
        <div class="error-icon">⚠️</div>
        <h3 class="error-title">${e}</h3>
        <p class="error-message">${t}</p>
        ${n?`<button class="error-action-btn" type="button">${n}</button>`:""}
      </div>
    `,n&&i)){const s=this.stepContainer.querySelector(".error-action-btn");s&&s.addEventListener("click",i)}}cleanup(){this.breathingStep&&(this.breathingStep.destroy(),this.breathingStep=null),this.reasonStep=null,this.mathStep=null,this.otpStep=null,this.overlay=null,this.modalContent=null,this.stepContainer=null,this.progressIndicator=null,this.catMessage=null,this.cancelBtn=null,this.nextBtn=null,this.srAnnouncement=null,this.focusableElements=[],this.firstFocusableElement=null,this.lastFocusableElement=null}maskEmail(e){const[t,n]=e.split("@");return t.length<=2?`${t[0]}***@${n}`:`${t[0]}${"*".repeat(t.length-1)}@${n}`}showGmailRegistrationError(){this.showErrorInModal("Gmail Not Registered","You need to register your Gmail address in the extension settings before you can disable protection.","Go to Settings",()=>{var e,t;this.close(),(t=(e=chrome.runtime).openOptionsPage)==null||t.call(e)})}injectStyles(){if(document.getElementById("challenge-modal-styles"))return;const e=document.createElement("style");e.id="challenge-modal-styles",e.textContent=`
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
        max-height: 90vh;
        overflow-y: auto;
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

      .cat-image {
        width: 120px;
        height: 120px;
        object-fit: cover;
        border-radius: 50%;
        margin-bottom: 12px;
        display: block;
        margin-left: auto;
        margin-right: auto;
      }

      .cat-message {
        font-size: 16px;
        color: #374151;
        margin: 0;
        font-weight: 500;
        line-height: 1.5;
      }

      .step-container {
        margin-bottom: 24px;
        min-height: 200px;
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
        font-size: 14px;
        transition: background 0.2s ease;
      }

      .cancel-btn:hover {
        background: #e5e7eb;
      }

      .cancel-btn:active {
        transform: scale(0.98);
      }

      .next-btn {
        padding: 10px 20px;
        background: #8b5cf6;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
        transition: all 0.2s ease;
      }

      .next-btn:disabled {
        background: #d1d5db;
        cursor: not-allowed;
        opacity: 0.6;
      }

      .next-btn:not(:disabled):hover {
        background: #7c3aed;
      }

      .next-btn:not(:disabled):active {
        transform: scale(0.98);
      }

      /* Screen reader only content */
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border-width: 0;
      }

      /* Reason Step Styles */
      .reason-step {
        padding: 20px 0;
      }

      .reason-step h2 {
        font-size: 20px;
        font-weight: 600;
        color: #374151;
        margin: 0 0 12px 0;
        text-align: center;
      }

      .reason-step .hint {
        font-size: 14px;
        color: #6b7280;
        margin: 0 0 16px 0;
        text-align: center;
      }

      .reason-step textarea {
        width: 100%;
        padding: 12px;
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        font-size: 14px;
        font-family: inherit;
        resize: vertical;
        min-height: 100px;
        box-sizing: border-box;
        transition: border-color 0.2s ease;
      }

      .reason-step textarea:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
      }

      .char-counter {
        text-align: right;
        font-size: 12px;
        color: #9ca3af;
        margin-top: 4px;
        font-weight: 500;
      }

      .char-counter.valid {
        color: #22c55e;
        font-weight: 600;
      }

      /* Math Step Styles */
      .math-step {
        padding: 20px 0;
        text-align: center;
      }

      .math-step h2 {
        font-size: 20px;
        font-weight: 600;
        color: #374151;
        margin: 0 0 12px 0;
      }

      .math-step .hint {
        font-size: 14px;
        color: #6b7280;
        margin: 0 0 24px 0;
      }

      .math-problem {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        font-size: 32px;
        font-weight: 700;
        margin: 24px 0;
        color: #374151;
      }

      .math-problem input {
        width: 100px;
        padding: 12px;
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        font-size: 32px;
        font-weight: 700;
        text-align: center;
        transition: border-color 0.2s ease;
      }

      .math-problem input:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
      }

      .error-message {
        color: #ef4444;
        font-size: 14px;
        text-align: center;
        margin-top: 8px;
        font-weight: 500;
      }

      .success-message {
        color: #22c55e;
        font-size: 14px;
        text-align: center;
        margin-top: 8px;
        font-weight: 600;
      }

      @media (max-width: 480px) {
        .modal-content {
          padding: 24px;
          width: 95%;
        }

        .cat-image {
          width: 80px;
          height: 80px;
        }

        .cat-message {
          font-size: 14px;
        }

        .step-container {
          min-height: 150px;
        }
      }

      /* Error Container Styles */
      .error-container {
        text-align: center;
        padding: 32px 20px;
      }

      .error-icon {
        font-size: 64px;
        margin-bottom: 16px;
      }

      .error-title {
        font-size: 20px;
        font-weight: 600;
        color: #ef4444;
        margin: 0 0 12px 0;
      }

      .error-message {
        font-size: 14px;
        color: #6b7280;
        line-height: 1.6;
        margin: 0 0 24px 0;
      }

      .error-action-btn {
        padding: 10px 24px;
        background: #ef4444;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
        transition: background 0.2s ease;
      }

      .error-action-btn:hover {
        background: #dc2626;
      }

      .error-action-btn:active {
        transform: scale(0.98);
      }
    `,document.head.appendChild(e)}}export{N as ChallengeModal};
