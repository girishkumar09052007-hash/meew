# Social Detox Extension - Setup Guide

## Overview

The Social Detox extension has two main AI-powered features that require configuration:

1. **YouTube Lie Detection** - Detects when you're watching entertainment instead of educational content
2. **OTP Protection** - Sends verification codes to your email when disabling protection

## Quick Setup Steps

### Step 1: Install the Extension

1. Build the extension:
   ```bash
   npm run build
   ```

2. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `dist` folder from the project

### Step 2: Configure Gemini API (for YouTube lie detection)

1. Get a free Gemini API key:
   - Go to https://aistudio.google.com/app/apikey
   - Click "Create API key"
   - Copy the key

2. Add the API key to the extension:
   - Open the extension popup (click the icon)
   - Go to "Settings" tab
   - Paste your API key in the "Gemini API Key" field
   - Click "Save"

**Features enabled with API key:**
- Detects entertainment vs educational YouTube videos
- Catches you if you lie about your study intention
- Automatic blocking of YouTube Shorts (always entertainment)

### Step 3: Configure EmailJS (for OTP feature)

1. Create a free EmailJS account:
   - Go to https://www.emailjs.com/
   - Sign up for free

2. Set up your email service:
   - In EmailJS dashboard, go to "Email Services"
   - Click "Add New Service"
   - Choose Gmail (or your preferred email provider)
   - Connect your email account

3. Create an email template:
   - Go to "Email Templates"
   - Click "Create New Template"
   - Use this template content:

   **Template Name:** `social_detox_otp`
   
   **Subject:** `Your Social Detox Verification Code`
   
   **Content:**
   ```
   Hi there!

   Your verification code is: {{otp_code}}

   This code will expire in {{expiry_minutes}} minutes.

   If you didn't request this code, you can safely ignore this email.

   Stay focused! 🐱
   
   - Social Detox
   ```

   **IMPORTANT:** Make sure to use these exact variable names:
   - `{{to_email}}` - Recipient email (auto-filled)
   - `{{otp_code}}` - The 6-digit code
   - `{{expiry_minutes}}` - Expiry time

4. Get your EmailJS credentials:
   - Service ID: Found in "Email Services" page
   - Template ID: Found in "Email Templates" page
   - Public Key: Found in "Account" > "General" (also called "User ID")

5. Add credentials to the extension:
   - Open extension popup > Settings tab
   - Scroll to "Email Service Configuration"
   - Enter your Service ID, Template ID, and Public Key
   - Click "Save Configuration"

6. Register your Gmail:
   - In the same Settings tab
   - Enter your Gmail address in "Gmail Registration"
   - Click "Save"

**Features enabled with EmailJS:**
- OTP verification in the 4-step disable challenge
- Email-based security layer

## Testing Your Setup

### Test 1: Basic Blocking
1. Add "youtube.com" to your blocklist in the extension popup
2. Visit YouTube
3. You should see the angry cat overlay immediately

### Test 2: YouTube Lie Detection (Requires API Key)
1. Make sure you have a Gemini API key configured
2. Visit YouTube (with YouTube in blocklist)
3. Tell the cat you want to watch a "Python tutorial"
4. Click "Let me in"
5. Try watching an entertainment video (e.g., music video, vlog)
6. The cat should detect and block you

### Test 3: OTP Feature (Requires EmailJS)
1. Make sure EmailJS is configured and Gmail is registered
2. Try to disable the master toggle in the popup
3. Complete the 4-step challenge:
   - Step 1: Provide a reason
   - Step 2: Solve the math problem
   - Step 3: Complete breathing exercise
   - Step 4: Enter OTP from your email
4. Check your email for the verification code

## Troubleshooting

### YouTube Lie Detection Not Working

**Symptoms:**
- Entertainment videos are not being blocked
- No overlay appears when watching non-educational content

**Solutions:**
1. Check if Gemini API key is set:
   - Open popup > Settings > Check "Gemini API Key" field
   - Should show "✅ API key saved"

2. Check browser console:
   - Open YouTube
   - Press F12 to open DevTools
   - Go to Console tab
   - Look for `[VIDEO MONITOR]` and `[CHATBOT]` logs

3. Test API key:
   - Open a new tab
   - Press F12 > Console
   - Type: `localStorage.getItem('social-detox-gemini-key')`
   - Should show your API key

**Common Issues:**
- API key quota exceeded: Get a new key from Google AI Studio
- API key not saved: Re-enter and save in Settings
- No internet connection: Check your network

### OTP Not Received

**Symptoms:**
- Email never arrives
- "Email service not configured" error

**Solutions:**
1. Verify EmailJS configuration:
   - Open popup > Settings
   - Check all three fields have values
   - Should show "✅ Email service configured"

2. Check spam folder:
   - The email might be in spam/junk

3. Test EmailJS directly:
   - Go to EmailJS dashboard
   - Use "Test" button to send a test email
   - If test works but extension doesn't, check your template variables

4. Check console for errors:
   - Open popup
   - Right-click > Inspect
   - Go to Console tab
   - Look for `[OTPService]` logs

**Common Issues:**
- Wrong template variable names: Must use `{{otp_code}}`, `{{to_email}}`, `{{expiry_minutes}}`
- EmailJS free tier limit reached: Upgrade plan or wait for next month
- Wrong Service ID/Template ID: Double-check IDs in EmailJS dashboard

### Extension Not Blocking Sites

**Symptoms:**
- Sites in blocklist are accessible
- No overlay appears

**Solutions:**
1. Check master toggle is ON:
   - Open popup
   - Master toggle should be green/enabled

2. Check site is in blocklist:
   - Open popup > Manage tab
   - Verify the site appears in the list

3. Reload the page:
   - After adding a site to blocklist, refresh the page

4. Check schedule:
   - Open popup > Schedule tab
   - If schedule is enabled, make sure current time is within active hours

5. Reinstall extension:
   - Remove from Chrome
   - Rebuild: `npm run build`
   - Re-add to Chrome

## Features Overview

### Without Configuration (Works Immediately)
- Basic website blocking
- Angry cat overlay
- Block/unblock sites
- Time-based scheduling
- Analytics tracking
- Adult content blocking

### With Gemini API Key
- YouTube entertainment detection
- Lie detection (checks if you're honest about study intentions)
- Auto-blocking of YouTube Shorts
- AI-powered content categorization

### With EmailJS
- OTP verification in disable challenge
- Email-based security layer
- Extra protection against impulsive disabling

## Support

If you're still having issues:

1. Check the browser console (F12) for error messages
2. Make sure you're using the latest version: `npm run build`
3. Try removing and reinstalling the extension
4. Clear browser extension storage:
   - Open `chrome://extensions/`
   - Find Social Detox
   - Click "Remove"
   - Reinstall

## Privacy & Security

- Your Gemini API key is stored locally in your browser
- No data is sent to any servers except:
  - Google AI Studio (for Gemini API calls)
  - EmailJS (for sending OTP emails)
- All your blocklist and settings stay in your browser
- No tracking or analytics sent to external servers
