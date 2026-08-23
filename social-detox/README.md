# Social Detox Extension

Block distracting websites with a playful cat overlay and AI-powered YouTube lie detection.

## 🚀 Quick Start

1. **Build the extension:**
   ```bash
   npm install
   npm run build
   ```

2. **Load in Chrome:**
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

3. **Start using:**
   - Click the extension icon
   - Add websites to block (youtube.com, facebook.com, etc.)
   - Visit blocked sites → See angry cat! 🐱

## ⚙️ Setup AI Features (Optional but Awesome!)

The extension works great without setup, but for YouTube lie detection and OTP protection:

### YouTube Lie Detection
**Get FREE Gemini API key:** https://aistudio.google.com/app/apikey
- Add key in Settings tab
- Now detects entertainment vs educational videos
- Catches you if you lie about studying! 😾

### OTP Email Verification
**Setup FREE EmailJS:** https://www.emailjs.com/
- Configure in Settings tab
- Adds email verification to disable challenge
- Extra security layer

**📖 Detailed setup:** See `SETUP_GUIDE.md`

## 🔍 Troubleshooting

**Extension not working?**
1. Open `check-extension-status.html` in Chrome
2. See what's red/yellow
3. Follow the fix suggestions

**YouTube videos not being blocked?**
- Need Gemini API key for smart detection
- Or add youtube.com to blocklist for full block

**More help:** See `WHATS_NOT_WORKING.md`

## 📁 Important Files

- **SETUP_GUIDE.md** - Step-by-step setup instructions
- **WHATS_NOT_WORKING.md** - Common issues & fixes  
- **check-extension-status.html** - Diagnostic tool

## ✨ Features

✅ Block any website with custom blocklist
✅ Angry cat overlay (3D or realistic)
✅ 4-step disable challenge (reason, math, breathing, OTP)
✅ Time-based scheduling
✅ YouTube lie detection (with API key)
✅ Adult content blocker
✅ Analytics dashboard
✅ Quick-add popular sites

## 📝 Development

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Run tests
npm test

# Development mode with auto-reload
npm run dev
```

## 🐛 Known Issues

None! The extension is working correctly. If features seem broken, they likely need configuration (API keys, EmailJS). See documentation above.

## 📄 License

MIT
