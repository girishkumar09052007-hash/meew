# Implementation Plan

## Overview

This implementation plan breaks down the Disable Protection feature into 20 sequential tasks. The feature prevents impulsive disabling of the Social Detox extension by requiring users to complete a multi-step challenge: breathing exercise, reason input, math problem, and OTP verification via Gmail.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2"] },
    { "id": 2, "tasks": ["3", "4", "5", "6", "7"] },
    { "id": 3, "tasks": ["8", "10", "11"] },
    { "id": 4, "tasks": ["9"] },
    { "id": 5, "tasks": ["12", "13", "14", "15", "16", "17"] },
    { "id": 6, "tasks": ["18"] },
    { "id": 7, "tasks": ["19"] },
    { "id": 8, "tasks": ["20"] }
  ]
}
```

```mermaid
graph TD
    T1[Task 1: Setup structure] --> T2[Task 2: Extend storage]
    T2 --> T3[Task 3: OTP service]
    T2 --> T4[Task 4: Session manager]
    T1 --> T5[Task 5: Breathing step]
    T1 --> T6[Task 6: Reason step]
    T1 --> T7[Task 7: Math step]
    T1 --> T8[Task 8: OTP step]
    T3 --> T8
    T4 --> T9[Task 9: Challenge modal]
    T5 --> T9
    T6 --> T9
    T7 --> T9
    T8 --> T9
    T9 --> T12[Task 12: Master toggle integration]
    T2 --> T10[Task 10: Gmail registration UI]
    T2 --> T11[Task 11: Email config UI]
    T9 --> T13[Task 13: Styles]
    T9 --> T14[Task 14: Accessibility]
    T9 --> T15[Task 15: Error handling]
    T3 --> T16[Task 16: OTP tests]
    T4 --> T17[Task 17: Session tests]
    T12 --> T18[Task 18: Integration tests]
    T14 --> T18
    T18 --> T19[Task 19: Manual testing]
    T19 --> T20[Task 20: Documentation]
```

## Tasks

- [x] 1. Setup project structure and type definitions
  - Create `src/disable-protection/` directory
  - Create `src/disable-protection/types.ts` with interfaces for ChallengeSession, OTPData, ChallengeModalState
  - Create `src/disable-protection/steps/` directory for step components
  - Update `src/types.ts` to add `registeredGmail?: string` to Settings interface
  - **Acceptance**: Directory structure matches design, all TypeScript interfaces defined, no compilation errors

- [x] 2. Extend storage module for disable-protection
  - Add new storage keys to `STORAGE_KEYS` constant in `storage.ts`: CHALLENGE_SESSION, OTP_DATA, OTP_RATE_LIMIT, REGISTERED_GMAIL, EMAIL_SERVICE_CONFIG
  - Implement `getRegisteredGmail()` function
  - Implement `saveRegisteredGmail(email: string)` function with @gmail.com validation
  - Add JSDoc comments for new functions
  - **Acceptance**: Gmail validation rejects non-Gmail addresses, functions properly read/write to browser.storage, type-safe implementations
  - **Depends on**: 1

- [x] 3. Implement OTP service
  - Create `src/disable-protection/otp-service.ts`
  - Implement `generate()` method for 6-digit OTP generation
  - Implement `sendOTP(email: string)` with EmailJS integration
  - Implement `verify(inputCode: string)` with expiration checking
  - Implement `checkRateLimit()` for 5 attempts/hour limit
  - Implement `clear()` method for cleanup
  - Add error handling for network failures
  - **Acceptance**: Generates valid 6-digit codes, sends emails via EmailJS, validates with 5-min expiration, rate limiting works, OTP cleared after verification
  - **Depends on**: 2

- [x] 4. Implement challenge session manager
  - Create `src/disable-protection/challenge-session.ts`
  - Implement `save(session: Partial<ChallengeSession>)` method
  - Implement `load()` method with expiration checking (10 minutes)
  - Implement `clear()` method
  - Add automatic cleanup of expired sessions
  - **Acceptance**: Sessions persist to browser.storage.local, expire after 10 minutes, load returns null for expired sessions, handles corrupted data gracefully
  - **Depends on**: 1

- [x] 5. Implement breathing exercise step
  - Create `src/disable-protection/steps/breathing-step.ts`
  - Implement `render()` method to create DOM structure
  - Implement `start(onComplete)` method with 30-second countdown
  - Implement `stop()` method to clear interval
  - Add CSS animation for breathing circle
  - Add timer display with live updates
  - Add screen reader text alternative
  - **Acceptance**: Displays animated breathing circle, countdown runs for 30 seconds, timer updates every second, calls onComplete when finished, accessible to screen readers
  - **Depends on**: 1


- [x] 6. Implement reason input step
  - Create `src/disable-protection/steps/reason-step.ts`
  - Implement `render()` method with textarea and character counter
  - Implement `attachListeners(onValidChange)` for real-time validation
  - Implement `getValue()` to retrieve entered text
  - Add character counter with live updates
  - Add visual feedback when 20+ characters reached
  - **Acceptance**: Textarea accepts input, character counter updates in real-time, validation triggers at 20 characters, visual indicator shows when valid, proper ARIA labels
  - **Depends on**: 1

- [x] 7. Implement math problem step
  - Create `src/disable-protection/steps/math-step.ts`
  - Implement `generateProblem()` to create random addition (10-50 range)
  - Implement `render()` method with problem display and input
  - Implement `attachListeners(onCorrect)` for answer validation
  - Implement `validateAnswer()` with error handling
  - Add logic to generate new problem on incorrect answer
  - Add success/error message display
  - **Acceptance**: Generates random addition problems, validates answers correctly, shows error on incorrect answer, generates new problem after error, input accepts only numeric values
  - **Depends on**: 1

- [x] 8. Implement OTP verification step
  - Create `src/disable-protection/steps/otp-step.ts`
  - Implement `render(email)` with masked email display
  - Implement `attachListeners(onValidInput, onResend)` for input and resend
  - Implement `showError(message)` for error display
  - Implement `showSuccess()` for successful verification
  - Implement `maskEmail(email)` helper function
  - Add 6-digit input with formatting
  - Add resend button functionality
  - **Acceptance**: Displays masked email, input accepts only 6 digits, validates format, shows appropriate messages, resend button triggers new OTP
  - **Depends on**: 1, 3

- [x] 9. Implement challenge modal orchestrator
  - Create `src/disable-protection/challenge-modal.ts`
  - Implement `open()` method to initialize and display modal
  - Implement `close()` method to hide modal (preserve session)
  - Implement `cancel()` method to close and cleanup
  - Implement `advanceStep()` to progress through steps
  - Implement `completeChallenge()` to disable extension
  - Add progress indicator rendering
  - Add cat character integration with step-specific messages
  - Add keyboard event handlers (ESC, Enter, Tab)
  - Add focus trap within modal
  - Load and resume from saved session
  - **Acceptance**: Modal displays as overlay, progress indicator shows "Step X of 4", cat character displays with messages, steps advance correctly, cancel works at all steps, keyboard navigation works, session resumes correctly
  - **Depends on**: 4, 5, 6, 7, 8

- [x] 10. Add Gmail registration UI to settings
  - Add Gmail registration section to `popup.html` settings panel
  - Add email input field with validation
  - Add save button and status display
  - Implement `loadGmail()` function in `popup.ts`
  - Implement save button handler with validation
  - Add success/error status messages
  - Add ARIA labels for accessibility
  - **Acceptance**: Gmail input visible in settings, only accepts @gmail.com addresses, shows validation errors, displays success on save, loads saved Gmail on popup open
  - **Depends on**: 2

- [x] 11. Add email service configuration UI
  - Add email service configuration section to `popup.html`
  - Add input fields for service ID, template ID, and public key
  - Add save button and status display
  - Implement save handler in `popup.ts`
  - Store credentials in browser.storage.local
  - Add helper text explaining EmailJS setup
  - **Acceptance**: Three input fields for EmailJS credentials, save button stores credentials, status confirms save, credentials persist, helper text guides users
  - **Depends on**: 2

- [x] 12. Integrate challenge modal with master toggle
  - Update master toggle event handler in `popup.ts`
  - Add lazy loading of ChallengeModal module
  - Implement onComplete callback to actually disable extension
  - Implement onCancel callback to keep extension enabled
  - Prevent default toggle behavior when disabling
  - Allow immediate enable without challenge
  - **Acceptance**: Clicking toggle OFF shows challenge, clicking ON enables immediately, toggle stays ON until challenge completes, extension disables only after completion, cancel keeps enabled, lazy loading works
  - **Depends on**: 9

- [ ] 13. Create challenge modal styles
  - Create `src/disable-protection/styles.css`
  - Add modal overlay and content styles
  - Add progress indicator styles
  - Add cat character container styles
  - Add breathing step animation styles
  - Add reason step textarea and counter styles
  - Add math step problem display styles
  - Add OTP step input and status styles
  - Add button styles (cancel, next, resend)
  - Add responsive design for different screen sizes
  - Add animations (slide-in, breathe)
  - **Acceptance**: Modal displays centered with backdrop blur, all components styled consistently, breathing animation smooth, buttons have hover states, responsive on small screens
  - **Depends on**: 9

- [ ] 14. Implement accessibility features
  - Add ARIA attributes to modal (role="dialog", aria-modal="true")
  - Implement focus trap within modal
  - Add keyboard navigation (Tab, Shift+Tab, Enter, ESC)
  - Implement screen reader announcements for step changes
  - Add ARIA live regions for dynamic content
  - Add descriptive labels for all inputs
  - Test with keyboard-only navigation
  - **Acceptance**: Modal announced as dialog, focus trapped, Tab cycles through elements, ESC closes modal, Enter advances when valid, step changes announced, all inputs have labels, fully keyboard navigable
  - **Depends on**: 9

- [-] 15. Add error handling and user feedback
  - Add error handling for missing Gmail registration
  - Add error handling for email send failures
  - Add error handling for network errors
  - Add error handling for expired OTPs
  - Add error handling for rate limit exceeded
  - Add error handling for session expiration
  - Implement user-friendly error messages
  - Add console logging for debugging
  - Add retry mechanisms where appropriate
  - **Acceptance**: Missing Gmail shows error with link to settings, email failures show error with resend, network errors show connectivity message, expired OTPs show message with resend, rate limit shows countdown, all errors logged
  - **Depends on**: 9


- [-] 16. Write unit tests for OTP service
  - Create test file `tests/unit/otp-service.test.ts`
  - Test OTP generation format (6 digits)
  - Test OTP expiration (5 minutes)
  - Test OTP verification (correct/incorrect)
  - Test rate limiting (5 attempts/hour)
  - Test cleanup after verification
  - Mock browser.storage and fetch API
  - Test error scenarios
  - **Acceptance**: All tests pass, code coverage >80% for otp-service.ts, tests use proper mocking, edge cases covered
  - **Depends on**: 3

- [ ] 17. Write unit tests for challenge session
  - Create test file `tests/unit/challenge-session.test.ts`
  - Test session save/load cycle
  - Test session expiration (10 minutes)
  - Test session clear
  - Test handling of corrupted data
  - Mock browser.storage
  - **Acceptance**: All tests pass, code coverage >80% for challenge-session.ts, expiration logic verified, edge cases covered
  - **Depends on**: 4

- [ ] 18. Write integration tests
  - Create test file `tests/integration/disable-protection.test.ts`
  - Test complete challenge flow (all 4 steps)
  - Test cancel at each step
  - Test session resume after close
  - Test OTP expiration during challenge
  - Test rate limiting during challenge
  - Mock EmailJS API calls
  - Test keyboard navigation
  - **Acceptance**: All integration tests pass, complete flow tested, cancel behavior verified, session persistence verified, error scenarios tested, keyboard navigation verified
  - **Depends on**: 12, 14

- [ ] 19. Manual testing and bug fixes
  - Test complete challenge flow manually
  - Test all error scenarios
  - Test keyboard navigation
  - Test screen reader compatibility
  - Test on different browsers (Chrome, Firefox, Edge)
  - Test email delivery with real EmailJS account
  - Fix any bugs discovered
  - Verify all acceptance criteria met
  - **Acceptance**: All manual test cases pass, no critical bugs, works on Chrome/Firefox/Edge, keyboard navigation works, screen reader announces correctly, email delivery reliable
  - **Depends on**: 18

- [ ] 20. Documentation and deployment
  - Create user guide for disable-protection feature
  - Document EmailJS setup process
  - Document Gmail registration process
  - Add troubleshooting section
  - Update main README.md
  - Create deployment checklist
  - Prepare rollout plan
  - **Acceptance**: User guide is clear and comprehensive, EmailJS setup documented, troubleshooting covers common issues, README updated, deployment checklist complete
  - **Depends on**: 19

## Notes

### Implementation Order
Tasks are designed to be completed sequentially with clear dependencies. Foundation tasks (1-4) must be completed first, followed by UI components (5-8), integration (9-12), polish (13-15), testing (16-19), and finally documentation (20).

### Testing Strategy
- Unit tests focus on core logic (OTP service, session manager)
- Integration tests verify end-to-end flows
- Manual testing ensures real-world usability
- Accessibility testing is critical for compliance

### EmailJS Configuration
Developers will need to create an EmailJS account and configure credentials before testing OTP functionality. The free tier (200 emails/month) is sufficient for development and testing.

### Browser Compatibility
Target browsers: Chrome 88+, Firefox 78+, Edge 88+ (Manifest V3 support required)
