# Requirements Document

## Introduction

The Disable Protection feature prevents impulsive disabling of the Social Detox browser extension by requiring users to complete a multi-step challenge before the extension can be turned off. This creates intentional friction to encourage users to reconsider their decision while still respecting their autonomy.

## Glossary

- **Extension**: The Social Detox browser extension
- **Master_Switch**: The toggle control that enables or disables the Extension
- **Challenge_Modal**: The overlay interface that displays the multi-step challenge
- **Breathing_Exercise**: A 30-second guided breathing animation (Step 1)
- **Reason_Input**: A text input requiring minimum 20 characters explaining why the user wants to disable (Step 2)
- **Math_Problem**: A simple arithmetic problem that must be solved correctly (Step 3)
- **OTP**: One-Time Password, a 6-digit verification code
- **OTP_Verification**: The process of sending and verifying an OTP via Gmail (Step 4)
- **Registered_Gmail**: The Gmail address the user has configured in Settings for OTP delivery
- **Email_Service**: The third-party service used to send emails (EmailJS, SendGrid, or similar)
- **Challenge_Session**: The active state while a user is progressing through the challenge steps
- **Progress_Indicator**: Visual display showing current step number (e.g., "Step 2 of 4")
- **Cat_Character**: The guilt-inducing mascot that appears during the challenge

## Requirements

### Requirement 1: Challenge Initiation

**User Story:** As a user, I want the extension to present a challenge when I try to disable it, so that I am encouraged to reconsider impulsive decisions.

#### Acceptance Criteria

1. WHEN the user clicks the Master_Switch to turn OFF the Extension, THE Extension SHALL display the Challenge_Modal instead of immediately disabling
2. THE Challenge_Modal SHALL prevent interaction with the underlying interface while active
3. THE Challenge_Modal SHALL display the Progress_Indicator showing "Step 1 of 4"
4. THE Challenge_Modal SHALL display the Cat_Character with a guilt-inducing message
5. THE Challenge_Modal SHALL provide a cancel option that closes the modal and keeps the Extension enabled

### Requirement 2: Breathing Exercise Step

**User Story:** As a user, I want to complete a breathing exercise, so that I can calm down before making a decision.

#### Acceptance Criteria

1. WHEN the Challenge_Modal opens, THE Breathing_Exercise SHALL display as the first step
2. THE Breathing_Exercise SHALL show a guided breathing animation
3. THE Breathing_Exercise SHALL run for exactly 30 seconds
4. WHILE the Breathing_Exercise is running, THE Challenge_Modal SHALL disable the "Next" button
5. WHEN 30 seconds have elapsed, THE Challenge_Modal SHALL enable the "Next" button
6. WHEN the user clicks "Next" after completion, THE Challenge_Modal SHALL advance to Step 2

### Requirement 3: Reason Input Step

**User Story:** As a user, I want to articulate my reason for disabling the extension, so that I can reflect on my decision.

#### Acceptance Criteria

1. WHEN the user advances to Step 2, THE Challenge_Modal SHALL display the Reason_Input field
2. THE Challenge_Modal SHALL display the Progress_Indicator showing "Step 2 of 4"
3. THE Reason_Input SHALL require a minimum of 20 characters
4. WHILE the Reason_Input contains fewer than 20 characters, THE Challenge_Modal SHALL disable the "Next" button
5. WHEN the Reason_Input contains 20 or more characters, THE Challenge_Modal SHALL enable the "Next" button
6. THE Challenge_Modal SHALL display a character counter showing current count and minimum requirement
7. WHEN the user clicks "Next" with valid input, THE Challenge_Modal SHALL advance to Step 3

### Requirement 4: Math Problem Step

**User Story:** As a user, I want to solve a math problem, so that I demonstrate deliberate intent to disable the extension.

#### Acceptance Criteria

1. WHEN the user advances to Step 3, THE Challenge_Modal SHALL display the Math_Problem
2. THE Challenge_Modal SHALL display the Progress_Indicator showing "Step 3 of 4"
3. THE Math_Problem SHALL be a simple addition problem with two numbers between 10 and 50
4. THE Challenge_Modal SHALL provide an input field for the answer
5. WHEN the user submits an incorrect answer, THE Challenge_Modal SHALL display an error message and generate a new Math_Problem
6. WHEN the user submits the correct answer, THE Challenge_Modal SHALL enable the "Next" button
7. WHEN the user clicks "Next" with correct answer, THE Challenge_Modal SHALL advance to Step 4

### Requirement 5: Gmail Registration Requirement

**User Story:** As a user, I want to register my Gmail address in Settings, so that I can receive OTP codes for verification.

#### Acceptance Criteria

1. THE Extension SHALL provide a Settings interface for Gmail registration
2. THE Settings interface SHALL validate that the entered email address is a valid Gmail address (ends with @gmail.com)
3. WHEN a valid Gmail address is entered, THE Extension SHALL store it as the Registered_Gmail
4. IF the user reaches Step 4 and no Registered_Gmail exists, THEN THE Challenge_Modal SHALL display an error message and prevent proceeding
5. THE error message SHALL direct the user to register their Gmail in Settings first

### Requirement 6: OTP Generation and Delivery

**User Story:** As a user, I want to receive an OTP via email, so that I can verify my identity before disabling the extension.

#### Acceptance Criteria

1. WHEN the user advances to Step 4, THE Extension SHALL generate a random 6-digit OTP
2. THE Extension SHALL send the OTP to the Registered_Gmail via the Email_Service
3. THE Extension SHALL store the OTP temporarily with a 5-minute expiration timestamp
4. THE Challenge_Modal SHALL display the Progress_Indicator showing "Step 4 of 4"
5. THE Challenge_Modal SHALL display a message indicating that an OTP has been sent to the Registered_Gmail
6. IF the email sending fails, THEN THE Challenge_Modal SHALL display an error message and provide a "Resend" button

### Requirement 7: OTP Verification

**User Story:** As a user, I want to enter the OTP I received, so that I can complete the verification and disable the extension.

#### Acceptance Criteria

1. THE Challenge_Modal SHALL provide an input field for the 6-digit OTP
2. WHEN the user enters a 6-digit code, THE Challenge_Modal SHALL enable the "Verify" button
3. WHEN the user clicks "Verify" with the correct OTP, THE Extension SHALL disable the Master_Switch and close the Challenge_Modal
4. WHEN the user clicks "Verify" with an incorrect OTP, THE Challenge_Modal SHALL display an error message
5. IF 5 minutes have elapsed since OTP generation, THEN THE Challenge_Modal SHALL display an expiration message and provide a "Resend" button
6. WHEN the user clicks "Resend", THE Extension SHALL generate and send a new OTP
7. WHEN the Extension is successfully disabled, THE Extension SHALL clear the temporary OTP from storage

### Requirement 8: Challenge Session Management

**User Story:** As a user, I want my progress to be maintained if I accidentally close the modal, so that I don't have to restart from the beginning.

#### Acceptance Criteria

1. WHEN the user is in a Challenge_Session, THE Extension SHALL store the current step number
2. IF the user closes the Challenge_Modal before completion, THEN THE Extension SHALL maintain the Challenge_Session state
3. WHEN the user reopens the Challenge_Modal within 10 minutes, THE Extension SHALL resume from the last completed step
4. IF 10 minutes have elapsed since the Challenge_Session started, THEN THE Extension SHALL reset to Step 1
5. WHEN the challenge is completed or cancelled, THE Extension SHALL clear the Challenge_Session state

### Requirement 9: Cancel Functionality

**User Story:** As a user, I want to cancel the disable process at any time, so that I can keep the extension enabled without completing all steps.

#### Acceptance Criteria

1. THE Challenge_Modal SHALL display a "Cancel" button on every step
2. WHEN the user clicks "Cancel", THE Challenge_Modal SHALL close immediately
3. WHEN the Challenge_Modal is cancelled, THE Extension SHALL remain enabled
4. WHEN the Challenge_Modal is cancelled, THE Extension SHALL clear the Challenge_Session state
5. WHEN the Challenge_Modal is cancelled, THE Extension SHALL clear any temporary OTP from storage

### Requirement 10: Cat Character Integration

**User Story:** As a user, I want to see the cat character during the challenge, so that I feel emotionally engaged with my decision.

#### Acceptance Criteria

1. THE Challenge_Modal SHALL display the Cat_Character on every step
2. THE Cat_Character SHALL display different guilt-inducing messages for each step
3. WHEN Step 1 is active, THE Cat_Character SHALL display a message about taking a moment to breathe
4. WHEN Step 2 is active, THE Cat_Character SHALL display a message asking why the user wants to leave
5. WHEN Step 3 is active, THE Cat_Character SHALL display a message about proving commitment
6. WHEN Step 4 is active, THE Cat_Character SHALL display a message about final verification
7. THE Cat_Character messages SHALL be empathetic but create gentle guilt

### Requirement 11: Email Service Configuration

**User Story:** As a developer, I want to configure the email service, so that OTP emails can be sent reliably.

#### Acceptance Criteria

1. THE Extension SHALL support configuration of Email_Service credentials (API key, service endpoint)
2. THE Extension SHALL store Email_Service credentials securely
3. THE Extension SHALL use the Email_Service API to send emails
4. THE email template SHALL include the 6-digit OTP prominently
5. THE email template SHALL include the extension name and purpose of the OTP
6. THE email template SHALL include the 5-minute expiration notice

### Requirement 12: Security and Privacy

**User Story:** As a user, I want my email and OTP to be handled securely, so that my privacy is protected.

#### Acceptance Criteria

1. THE Extension SHALL NOT store OTP codes in permanent storage
2. THE Extension SHALL clear expired OTP codes automatically
3. THE Extension SHALL NOT log or transmit OTP codes except to the Email_Service
4. THE Extension SHALL validate that the Registered_Gmail belongs to the user before sending OTP
5. THE Extension SHALL rate-limit OTP generation to prevent abuse (maximum 5 OTPs per hour)

### Requirement 13: Progress Indicator Display

**User Story:** As a user, I want to see my progress through the challenge, so that I know how many steps remain.

#### Acceptance Criteria

1. THE Progress_Indicator SHALL display the current step number and total steps
2. THE Progress_Indicator SHALL use the format "Step X of 4"
3. THE Progress_Indicator SHALL update immediately when advancing to the next step
4. THE Progress_Indicator SHALL be visually prominent in the Challenge_Modal
5. THE Progress_Indicator SHALL optionally display visual progress (e.g., progress bar or step dots)

### Requirement 14: Error Handling and User Feedback

**User Story:** As a user, I want clear feedback when errors occur, so that I understand what went wrong and how to proceed.

#### Acceptance Criteria

1. WHEN an error occurs during any step, THE Challenge_Modal SHALL display a clear error message
2. THE error message SHALL explain what went wrong in user-friendly language
3. THE error message SHALL provide actionable next steps when possible
4. WHEN the Email_Service fails, THE Challenge_Modal SHALL provide a "Resend" option
5. WHEN network errors occur, THE Challenge_Modal SHALL indicate the issue and suggest checking connectivity
6. THE Challenge_Modal SHALL log errors to the browser console for debugging purposes

### Requirement 15: Accessibility

**User Story:** As a user with accessibility needs, I want the challenge to be usable with keyboard and screen readers, so that I can complete it independently.

#### Acceptance Criteria

1. THE Challenge_Modal SHALL be navigable using keyboard only (Tab, Enter, Escape)
2. THE Challenge_Modal SHALL support Escape key to cancel
3. THE Challenge_Modal SHALL provide ARIA labels for all interactive elements
4. THE Challenge_Modal SHALL announce step changes to screen readers
5. THE Challenge_Modal SHALL maintain focus management when transitioning between steps
6. THE Breathing_Exercise SHALL provide text alternatives for the visual animation
