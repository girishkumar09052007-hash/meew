/**
 * AI-powered intention-tracking chatbot using Gemini API.
 * Asks what the user wants to watch, remembers it, and catches them if they lie.
 */

export type ChatDecision = 'allow' | 'block' | 'thinking' | 'asking_intention'

export interface ChatResponse {
  message: string
  decision: ChatDecision
  allowMinutes?: number
}

export interface UserIntention {
  stated: string
  timestamp: number
  siteVisited: string
}

// Store user intentions and API key
const INTENTION_KEY = 'social-detox-user-intention'
const API_KEY_STORAGE = 'social-detox-gemini-key'

// Cat's initial question
export const INITIAL_MESSAGE = "Hey there! 🐱 Before you enter, tell me honestly — what are you planning to watch on this site?"

export const TOO_SHORT_MESSAGE = "Come on, be specific! 🐱 What exactly are you looking for?"

/**
 * Site categorization for different chatbot behaviors
 */
export type SiteCategory = 'entertainment-only' | 'mixed-purpose'

/**
 * Determine if a site is entertainment-only or mixed-purpose
 */
export function getSiteCategory(hostname: string): SiteCategory {
  const entertainmentOnlySites = [
    'instagram.com',
    'tiktok.com',
    'facebook.com',
    'twitter.com',
    'x.com',
    'reddit.com',
    'netflix.com',
    'hulu.com',
    'twitch.tv',
    'snapchat.com',
    '9gag.com',
    'imgur.com'
  ]
  
  return entertainmentOnlySites.some(site => hostname.includes(site)) 
    ? 'entertainment-only' 
    : 'mixed-purpose'
}

/**
 * Get the initial message based on site category
 */
export function getInitialMessage(hostname: string): string {
  const category = getSiteCategory(hostname)
  
  if (category === 'entertainment-only') {
    const siteName = hostname.replace('www.', '').split('.')[0]
    const capitalizedSiteName = siteName.charAt(0).toUpperCase() + siteName.slice(1)
    return `Hey! 🐱 ${capitalizedSiteName} is for entertainment only. There's no study content here. Take a break and come back when you're done with work!`
  }
  
  return INITIAL_MESSAGE
}

/**
 * Check if we should ask for user intention
 */
export function shouldAskIntention(hostname: string): boolean {
  return getSiteCategory(hostname) === 'mixed-purpose'
}

/**
 * Save/Get Gemini API key
 */
export function saveApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE, key)
}

export function getApiKey(): string | null {
  return localStorage.getItem(API_KEY_STORAGE)
}

/**
 * Save user's stated intention
 */
function saveIntention(intention: string, site: string): void {
  const data: UserIntention = {
    stated: intention,
    timestamp: Date.now(),
    siteVisited: site
  }
  console.log('[CHATBOT] Saving intention:', data)
  sessionStorage.setItem(INTENTION_KEY, JSON.stringify(data))
  console.log('[CHATBOT] Intention saved to sessionStorage')
}

/**
 * Get user's previous intention
 */
function getIntention(): UserIntention | null {
  console.log('[CHATBOT] Getting intention from sessionStorage')
  const stored = sessionStorage.getItem(INTENTION_KEY)
  console.log('[CHATBOT] Stored intention raw:', stored)
  
  if (!stored) {
    console.log('[CHATBOT] No intention found in sessionStorage')
    return null
  }
  
  try {
    const data = JSON.parse(stored) as UserIntention
    console.log('[CHATBOT] Parsed intention:', data)
    
    if (Date.now() - data.timestamp > 30 * 60 * 1000) {
      console.log('[CHATBOT] Intention expired (>30 minutes old), clearing')
      sessionStorage.removeItem(INTENTION_KEY)
      return null
    }
    
    console.log('[CHATBOT] Returning valid intention')
    return data
  } catch (error) {
    console.error('[CHATBOT] Error parsing intention:', error)
    return null
  }
}

/**
 * Clear stored intention
 */
export function clearIntention(): void {
  sessionStorage.removeItem(INTENTION_KEY)
}

/**
 * Call Gemini API to analyze user intention
 */
async function analyzeIntentionWithAI(userInput: string, site: string): Promise<ChatResponse> {
  const apiKey = getApiKey()
  
  if (!apiKey) {
    // Fallback to simple keyword matching if no API key
    return analyzeIntentionSimple(userInput, site)
  }

  try {
    const prompt = `You are a friendly but strict cat guardian helping someone stay focused. 
    
The user wants to visit "${site}" and says: "${userInput}"

Analyze if this is:
1. STUDY/WORK related (tutorials, learning, research, documentation, educational content)
2. ENTERTAINMENT (fun videos, music videos, gaming, memes, comedy, vlogs, shorts)
3. VAGUE (unclear intention)

Respond in JSON format:
{
  "category": "study" | "entertainment" | "vague",
  "confidence": 0-100,
  "message": "A friendly cat response (use 🐱 emoji)",
  "allowMinutes": 15 (only if study/work, otherwise 0)
}

Be strict but friendly. If it's clearly entertainment, encourage them to finish work first.`

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    })

    if (!response.ok) {
      throw new Error('API request failed')
    }

    const data = await response.json()
    const text = data.candidates[0].content.parts[0].text
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Invalid response format')
    }
    
    const result = JSON.parse(jsonMatch[0])
    
    // Save intention if it's study-related
    if (result.category === 'study') {
      saveIntention(userInput, site)
    }
    
    return {
      message: result.message,
      decision: result.category === 'study' ? 'allow' : 'block',
      allowMinutes: result.allowMinutes || 0
    }
    
  } catch (error) {
    console.error('Gemini API error:', error)
    // Fallback to simple analysis
    return analyzeIntentionSimple(userInput, site)
  }
}

/**
 * Simple keyword-based analysis (fallback)
 */
function analyzeIntentionSimple(userInput: string, site: string): ChatResponse {
  const lower = userInput.toLowerCase()
  
  const studyKeywords = ['study', 'learn', 'tutorial', 'course', 'education', 'research', 'homework', 'documentation']
  const entertainmentKeywords = ['fun', 'entertainment', 'funny', 'meme', 'game', 'music video', 'comedy', 'vlog']
  
  const hasStudy = studyKeywords.some(kw => lower.includes(kw))
  const hasEntertainment = entertainmentKeywords.some(kw => lower.includes(kw))
  
  if (hasStudy && !hasEntertainment) {
    saveIntention(userInput, site)
    return {
      message: `Alright, I trust you! 🐱 You said "${userInput}". I'll give you 15 minutes. But I'm watching! 👀`,
      decision: 'allow',
      allowMinutes: 15
    }
  }
  
  if (hasEntertainment) {
    return {
      message: `At least you're honest! 🐱 But entertainment can wait. Finish your work first, then enjoy guilt-free!`,
      decision: 'block'
    }
  }
  
  return {
    message: `Hmm, "${userInput}" sounds vague. 🐱 Be more specific — are you looking for educational content or entertainment?`,
    decision: 'thinking'
  }
}

/**
 * Evaluate user's stated intention
 */
export async function evaluateReason(reason: string, site: string = 'this site'): Promise<ChatResponse> {
  const lower = reason.toLowerCase().trim()

  if (lower.length < 8) {
    return {
      message: TOO_SHORT_MESSAGE,
      decision: 'thinking'
    }
  }

  return await analyzeIntentionWithAI(reason, site)
}

/**
 * Check if user is lying using AI
 */
export async function checkIfLying(actualContent: string): Promise<ChatResponse | null> {
  console.log('[CHATBOT] checkIfLying() called with actualContent:', actualContent)
  
  const intention = getIntention()
  console.log('[CHATBOT] Retrieved intention:', intention)
  
  if (!intention) {
    console.log('[CHATBOT] No intention found, cannot check for lies')
    return null
  }

  const apiKey = getApiKey()
  console.log('[CHATBOT] API key present:', !!apiKey)
  
  if (!apiKey) {
    console.log('[CHATBOT] No API key, using simple fallback check')
    // Simple fallback check
    return checkIfLyingSimple(actualContent, intention)
  }

  try {
    console.log('[CHATBOT] Calling Gemini API for lie detection...')
    const prompt = `You are a cat guardian catching someone who might be lying.

They said they wanted to watch: "${intention.stated}"
But they're actually watching: "${actualContent}"

Analyze if they're lying (watching entertainment when they said study/work).

Respond in JSON:
{
  "isLying": true | false,
  "message": "Angry cat message if lying (use 🐱😾 emoji), or null if honest"
}

Be strict — if they said study but watching entertainment, call them out!`

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    })

    console.log('[CHATBOT] Gemini API response status:', response.status)

    if (!response.ok) {
      throw new Error('API request failed')
    }

    const data = await response.json()
    console.log('[CHATBOT] Gemini API response data:', data)
    
    const text = data.candidates[0].content.parts[0].text
    console.log('[CHATBOT] Gemini API text response:', text)
    
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    
    if (!jsonMatch) {
      throw new Error('Invalid response format')
    }
    
    const result = JSON.parse(jsonMatch[0])
    console.log('[CHATBOT] Parsed result:', result)
    
    if (result.isLying) {
      console.log('[CHATBOT] User is LYING! Clearing intention and returning block response')
      clearIntention()
      return {
        message: result.message || `🚨 You lied to me! 🐱😾 You said "${intention.stated}" but you're watching something else!`,
        decision: 'block'
      }
    }
    
    console.log('[CHATBOT] User is honest, returning null')
    return null
    
  } catch (error) {
    console.error('[CHATBOT] Gemini API error:', error)
    console.log('[CHATBOT] Falling back to simple lie detection')
    return checkIfLyingSimple(actualContent, intention)
  }
}

/**
 * Simple lie detection (fallback)
 */
function checkIfLyingSimple(actualContent: string, intention: UserIntention): ChatResponse | null {
  console.log('[CHATBOT] checkIfLyingSimple() called')
  console.log('[CHATBOT] Stated intention:', intention.stated)
  console.log('[CHATBOT] Actual content:', actualContent)
  
  const stated = intention.stated.toLowerCase()
  const actual = actualContent.toLowerCase()
  
  const studyKeywords = ['study', 'learn', 'tutorial', 'education']
  const entertainmentKeywords = ['fun', 'entertainment', 'funny', 'meme', 'game', 'music video']
  
  const saidStudy = studyKeywords.some(kw => stated.includes(kw))
  const watchingEntertainment = entertainmentKeywords.some(kw => actual.includes(kw))
  
  console.log('[CHATBOT] Said study?', saidStudy)
  console.log('[CHATBOT] Watching entertainment?', watchingEntertainment)
  
  if (saidStudy && watchingEntertainment) {
    console.log('[CHATBOT] LIE DETECTED in simple check! Clearing intention')
    clearIntention()
    return {
      message: `🚨 HEY! You told me "${intention.stated}", but I see you're watching entertainment! You lied! 🐱😾`,
      decision: 'block'
    }
  }
  
  console.log('[CHATBOT] No lie detected in simple check')
  return null
}

/**
 * Categorize YouTube video content as entertainment or educational
 * Returns true if entertainment (should block), false if educational (should allow)
 */
export async function isEntertainmentContent(videoTitle: string): Promise<boolean> {
  console.log('[CHATBOT] isEntertainmentContent() called with title:', videoTitle)
  
  const apiKey = getApiKey()
  console.log('[CHATBOT] API key present:', !!apiKey)
  
  if (!apiKey) {
    console.log('[CHATBOT] No API key, using simple fallback categorization')
    return isEntertainmentContentSimple(videoTitle)
  }

  try {
    console.log('[CHATBOT] Calling Gemini API for content categorization...')
    const prompt = `You are a strict content filter helping someone stay focused on their studies.

Analyze this YouTube video title: "${videoTitle}"

Categorize it as either:
1. EDUCATIONAL - Tutorials, lectures, how-to guides, documentaries, study content, skill-building, academic content
2. ENTERTAINMENT - Music videos, gaming, vlogs, comedy, memes, shorts, reaction videos, entertainment content

Respond in JSON:
{
  "category": "educational" | "entertainment",
  "confidence": 0-100,
  "reason": "Brief explanation"
}

Be strict — if there's any doubt, categorize as entertainment.`

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    })

    console.log('[CHATBOT] Gemini API response status:', response.status)

    if (!response.ok) {
      throw new Error('API request failed')
    }

    const data = await response.json()
    console.log('[CHATBOT] Gemini API response data:', data)
    
    const text = data.candidates[0].content.parts[0].text
    console.log('[CHATBOT] Gemini API text response:', text)
    
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    
    if (!jsonMatch) {
      throw new Error('Invalid response format')
    }
    
    const result = JSON.parse(jsonMatch[0])
    console.log('[CHATBOT] Parsed result:', result)
    
    const isEntertainment = result.category === 'entertainment'
    console.log('[CHATBOT] Is entertainment?', isEntertainment, '(confidence:', result.confidence + '%)')
    
    return isEntertainment
    
  } catch (error) {
    console.error('[CHATBOT] Gemini API error:', error)
    console.log('[CHATBOT] Falling back to simple categorization')
    return isEntertainmentContentSimple(videoTitle)
  }
}

/**
 * Simple entertainment detection (fallback)
 */
function isEntertainmentContentSimple(videoTitle: string): boolean {
  console.log('[CHATBOT] isEntertainmentContentSimple() called')
  
  const lower = videoTitle.toLowerCase()
  
  // Educational keywords
  const educationalKeywords = [
    'tutorial', 'how to', 'learn', 'course', 'lecture', 'lesson',
    'education', 'study', 'guide', 'explained', 'documentary',
    'programming', 'coding', 'math', 'science', 'history',
    'physics', 'chemistry', 'biology', 'calculus', 'algebra'
  ]
  
  // Entertainment keywords
  const entertainmentKeywords = [
    'funny', 'comedy', 'meme', 'prank', 'reaction', 'vlog',
    'gaming', 'gameplay', 'let\'s play', 'music video', 'mv',
    'shorts', 'tiktok', 'viral', 'challenge', 'roast',
    'drama', 'gossip', 'celebrity', 'trailer', 'movie clip'
  ]
  
  const hasEducational = educationalKeywords.some(kw => lower.includes(kw))
  const hasEntertainment = entertainmentKeywords.some(kw => lower.includes(kw))
  
  console.log('[CHATBOT] Has educational keywords?', hasEducational)
  console.log('[CHATBOT] Has entertainment keywords?', hasEntertainment)
  
  // If has entertainment keywords, it's entertainment
  if (hasEntertainment) {
    console.log('[CHATBOT] Categorized as ENTERTAINMENT (has entertainment keywords)')
    return true
  }
  
  // If has educational keywords, it's educational
  if (hasEducational) {
    console.log('[CHATBOT] Categorized as EDUCATIONAL (has educational keywords)')
    return false
  }
  
  // Default to entertainment if unclear (strict mode)
  console.log('[CHATBOT] Unclear category, defaulting to ENTERTAINMENT (strict mode)')
  return true
}

/**
 * Returns encouraging message
 */
export function getGoBackMessage(): string {
  const messages = [
    "Great choice! 🐱 Stay focused — you've got this!",
    "That's the spirit! 🐱 Your future self will thank you.",
    "Nice! 🐱 Every time you resist, you build mental strength.",
    "Proud of you! 🐱 Now go crush that task!",
    "Smart decision! 🐱 You're building discipline!",
  ]
  return messages[Math.floor(Math.random() * messages.length)]!
}
