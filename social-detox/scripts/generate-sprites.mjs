/**
 * Generates cat sprite sheets as base64-encoded SVG data URIs.
 * Each sprite sheet has 4 frames (64×64px each) arranged horizontally.
 * Total sheet size: 256×64px.
 *
 * Run with: node scripts/generate-sprites.mjs
 * Outputs updated content for src/assets/sprites.ts
 */

// Frame dimensions
const FRAME_W = 64
const FRAME_H = 64
const FRAME_COUNT = 4
const SHEET_W = FRAME_W * FRAME_COUNT
const SHEET_H = FRAME_H

/**
 * Draw a single cat frame as SVG elements.
 * offsetX: x position of this frame in the sheet
 * variant: 'tabby' | 'tuxedo' | 'orange' | 'calico'
 * frame: 0-3 (animation frame index — slight pose variation)
 */
function catFrame(offsetX, variant, frame) {
  // Color palettes per variant
  const palettes = {
    tabby: {
      body: '#c8a46e',
      belly: '#e8d5b0',
      stripes: '#8b6914',
      nose: '#ffb3ba',
      eyes: '#4a9e4a',
      pupils: '#1a1a1a',
      outline: '#5c3d11',
    },
    tuxedo: {
      body: '#2a2a2a',
      belly: '#f5f5f5',
      stripes: '#1a1a1a',
      nose: '#ffb3ba',
      eyes: '#4a9e4a',
      pupils: '#1a1a1a',
      outline: '#111111',
    },
    orange: {
      body: '#e8832a',
      belly: '#f5c87a',
      stripes: '#c05a10',
      nose: '#ffb3ba',
      eyes: '#4a9e4a',
      pupils: '#1a1a1a',
      outline: '#8b3a00',
    },
    calico: {
      body: '#f5f0e8',
      belly: '#ffffff',
      stripes: '#e8832a',
      nose: '#ffb3ba',
      eyes: '#4a9e4a',
      pupils: '#1a1a1a',
      outline: '#8b6914',
    },
  }

  const p = palettes[variant]

  // Animation: slight tail and ear movement per frame
  const tailCurves = [
    'M 44 52 Q 58 48 56 38',   // frame 0: tail up-right
    'M 44 52 Q 60 50 58 40',   // frame 1: tail more right
    'M 44 52 Q 58 54 56 44',   // frame 2: tail down-right
    'M 44 52 Q 56 56 54 46',   // frame 3: tail more down
  ]

  // Ear tip positions (slight wiggle)
  const earTips = [
    { lx: 18, ly: 10, rx: 46, ry: 10 },
    { lx: 17, ly: 9,  rx: 47, ry: 9  },
    { lx: 18, ly: 11, rx: 46, ry: 11 },
    { lx: 19, ly: 10, rx: 45, ry: 10 },
  ]

  const tail = tailCurves[frame % 4]
  const ear = earTips[frame % 4]

  // Calico patches (only for calico variant)
  const calicoPatches = variant === 'calico'
    ? `<ellipse cx="${offsetX + 28}" cy="32" rx="8" ry="6" fill="#e8832a" opacity="0.8"/>
       <ellipse cx="${offsetX + 38}" cy="40" rx="6" ry="5" fill="#2a2a2a" opacity="0.7"/>`
    : ''

  // Tabby stripes
  const tabbyStripes = (variant === 'tabby' || variant === 'orange')
    ? `<line x1="${offsetX + 22}" y1="28" x2="${offsetX + 22}" y2="44" stroke="${p.stripes}" stroke-width="1.5" opacity="0.6"/>
       <line x1="${offsetX + 26}" y1="26" x2="${offsetX + 26}" y2="46" stroke="${p.stripes}" stroke-width="1.5" opacity="0.6"/>
       <line x1="${offsetX + 30}" y1="26" x2="${offsetX + 30}" y2="46" stroke="${p.stripes}" stroke-width="1.5" opacity="0.6"/>`
    : ''

  return `
  <!-- Frame ${frame} for ${variant} at x=${offsetX} -->
  <!-- Background (transparent) -->

  <!-- Tail -->
  <path d="${tail.replace(/(\d+)/g, (m) => String(parseInt(m) + (m.includes('.') ? 0 : offsetX > 0 && tail.indexOf(m) > 1 ? 0 : 0)))}"
    stroke="${p.body}" stroke-width="5" fill="none" stroke-linecap="round"
    transform="translate(${offsetX}, 0)"/>
  <path d="${tail}"
    stroke="${p.outline}" stroke-width="6.5" fill="none" stroke-linecap="round" opacity="0.3"
    transform="translate(${offsetX}, 0)"/>

  <!-- Body -->
  <ellipse cx="${offsetX + 32}" cy="42" rx="16" ry="14" fill="${p.body}" stroke="${p.outline}" stroke-width="1.5"/>

  <!-- Belly -->
  <ellipse cx="${offsetX + 32}" cy="44" rx="9" ry="9" fill="${p.belly}" opacity="0.9"/>

  ${calicoPatches}
  ${tabbyStripes}

  <!-- Head -->
  <circle cx="${offsetX + 32}" cy="26" r="14" fill="${p.body}" stroke="${p.outline}" stroke-width="1.5"/>

  <!-- Left ear -->
  <polygon points="${offsetX + 20},22 ${offsetX + ear.lx},${ear.ly} ${offsetX + 26},20"
    fill="${p.body}" stroke="${p.outline}" stroke-width="1.5"/>
  <!-- Left inner ear -->
  <polygon points="${offsetX + 21},21 ${offsetX + ear.lx + 1},${ear.ly + 3} ${offsetX + 25},20"
    fill="${p.nose}" opacity="0.6"/>

  <!-- Right ear -->
  <polygon points="${offsetX + 44},22 ${offsetX + ear.rx},${ear.ry} ${offsetX + 38},20"
    fill="${p.body}" stroke="${p.outline}" stroke-width="1.5"/>
  <!-- Right inner ear -->
  <polygon points="${offsetX + 43},21 ${offsetX + ear.rx - 1},${ear.ry + 3} ${offsetX + 39},20"
    fill="${p.nose}" opacity="0.6"/>

  <!-- Eyes -->
  <ellipse cx="${offsetX + 27}" cy="25" rx="4" ry="4.5" fill="${p.eyes}" stroke="${p.outline}" stroke-width="1"/>
  <ellipse cx="${offsetX + 37}" cy="25" rx="4" ry="4.5" fill="${p.eyes}" stroke="${p.outline}" stroke-width="1"/>
  <!-- Pupils -->
  <ellipse cx="${offsetX + 27}" cy="25" rx="2" ry="3" fill="${p.pupils}"/>
  <ellipse cx="${offsetX + 37}" cy="25" rx="2" ry="3" fill="${p.pupils}"/>
  <!-- Eye shine -->
  <circle cx="${offsetX + 26}" cy="23" r="1" fill="white" opacity="0.8"/>
  <circle cx="${offsetX + 36}" cy="23" r="1" fill="white" opacity="0.8"/>

  <!-- Nose -->
  <polygon points="${offsetX + 32},29 ${offsetX + 30},31 ${offsetX + 34},31"
    fill="${p.nose}" stroke="${p.outline}" stroke-width="0.5"/>

  <!-- Mouth -->
  <path d="M ${offsetX + 30} 32 Q ${offsetX + 32} 34 ${offsetX + 34} 32"
    stroke="${p.outline}" stroke-width="1" fill="none"/>

  <!-- Whiskers left -->
  <line x1="${offsetX + 18}" y1="29" x2="${offsetX + 29}" y2="30" stroke="${p.outline}" stroke-width="0.8" opacity="0.7"/>
  <line x1="${offsetX + 18}" y1="31" x2="${offsetX + 29}" y2="31" stroke="${p.outline}" stroke-width="0.8" opacity="0.7"/>
  <line x1="${offsetX + 18}" y1="33" x2="${offsetX + 29}" y2="32" stroke="${p.outline}" stroke-width="0.8" opacity="0.7"/>

  <!-- Whiskers right -->
  <line x1="${offsetX + 46}" y1="29" x2="${offsetX + 35}" y2="30" stroke="${p.outline}" stroke-width="0.8" opacity="0.7"/>
  <line x1="${offsetX + 46}" y1="31" x2="${offsetX + 35}" y2="31" stroke="${p.outline}" stroke-width="0.8" opacity="0.7"/>
  <line x1="${offsetX + 46}" y1="33" x2="${offsetX + 35}" y2="32" stroke="${p.outline}" stroke-width="0.8" opacity="0.7"/>

  <!-- Front paws -->
  <ellipse cx="${offsetX + 26}" cy="55" rx="5" ry="3.5" fill="${p.body}" stroke="${p.outline}" stroke-width="1"/>
  <ellipse cx="${offsetX + 38}" cy="55" rx="5" ry="3.5" fill="${p.body}" stroke="${p.outline}" stroke-width="1"/>
  <!-- Paw toes -->
  <line x1="${offsetX + 23}" y1="55" x2="${offsetX + 23}" y2="58" stroke="${p.outline}" stroke-width="0.8"/>
  <line x1="${offsetX + 26}" y1="55" x2="${offsetX + 26}" y2="58" stroke="${p.outline}" stroke-width="0.8"/>
  <line x1="${offsetX + 29}" y1="55" x2="${offsetX + 29}" y2="58" stroke="${p.outline}" stroke-width="0.8"/>
  <line x1="${offsetX + 35}" y1="55" x2="${offsetX + 35}" y2="58" stroke="${p.outline}" stroke-width="0.8"/>
  <line x1="${offsetX + 38}" y1="55" x2="${offsetX + 38}" y2="58" stroke="${p.outline}" stroke-width="0.8"/>
  <line x1="${offsetX + 41}" y1="55" x2="${offsetX + 41}" y2="58" stroke="${p.outline}" stroke-width="0.8"/>
`
}

/**
 * Generate a full sprite sheet SVG for a given variant.
 */
function generateSpriteSheet(variant) {
  const frames = Array.from({ length: FRAME_COUNT }, (_, i) =>
    catFrame(i * FRAME_W, variant, i)
  ).join('\n')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET_W}" height="${SHEET_H}" viewBox="0 0 ${SHEET_W} ${SHEET_H}">
  <defs>
    <clipPath id="frame0"><rect x="0" y="0" width="${FRAME_W}" height="${FRAME_H}"/></clipPath>
    <clipPath id="frame1"><rect x="${FRAME_W}" y="0" width="${FRAME_W}" height="${FRAME_H}"/></clipPath>
    <clipPath id="frame2"><rect x="${FRAME_W * 2}" y="0" width="${FRAME_W}" height="${FRAME_H}"/></clipPath>
    <clipPath id="frame3"><rect x="${FRAME_W * 3}" y="0" width="${FRAME_W}" height="${FRAME_H}"/></clipPath>
  </defs>
  ${frames}
</svg>`
}

/**
 * Convert SVG string to base64 data URI.
 */
function svgToDataUri(svgString) {
  const base64 = Buffer.from(svgString).toString('base64')
  return `data:image/svg+xml;base64,${base64}`
}

// Generate all variants
const variants = ['tabby', 'tuxedo', 'orange', 'calico']
const results = {}

for (const variant of variants) {
  const svg = generateSpriteSheet(variant)
  const dataUri = svgToDataUri(svg)
  results[variant] = dataUri
  console.log(`Generated ${variant}: ${dataUri.length} chars`)
}

// Output the sprites.ts content
const spritesTs = `/**
 * Cat sprite assets — base64-encoded SVG data URIs.
 * Generated by scripts/generate-sprites.mjs
 * Each sprite sheet contains ${FRAME_COUNT} frames arranged horizontally.
 * Frame size: ${FRAME_W}×${FRAME_H}px. Sheet size: ${SHEET_W}×${SHEET_H}px.
 */

export interface SpriteMetadata {
  /** Total number of animation frames in the sprite sheet */
  frameCount: number
  /** Width of each frame in pixels */
  frameWidth: number
  /** Height of each frame in pixels */
  frameHeight: number
  /** Milliseconds to display each frame */
  frameDuration: number
  /** Base64-encoded SVG data URI for the sprite sheet */
  dataUri: string
}

export const sprites: Record<string, SpriteMetadata> = {
  tabby: {
    frameCount: ${FRAME_COUNT},
    frameWidth: ${FRAME_W},
    frameHeight: ${FRAME_H},
    frameDuration: 200,
    dataUri: '${results['tabby']}',
  },
  tuxedo: {
    frameCount: ${FRAME_COUNT},
    frameWidth: ${FRAME_W},
    frameHeight: ${FRAME_H},
    frameDuration: 200,
    dataUri: '${results['tuxedo']}',
  },
  orange: {
    frameCount: ${FRAME_COUNT},
    frameWidth: ${FRAME_W},
    frameHeight: ${FRAME_H},
    frameDuration: 200,
    dataUri: '${results['orange']}',
  },
  calico: {
    frameCount: ${FRAME_COUNT},
    frameWidth: ${FRAME_W},
    frameHeight: ${FRAME_H},
    frameDuration: 200,
    dataUri: '${results['calico']}',
  },
}
`

import { writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const outputPath = join(__dirname, '..', 'src', 'assets', 'sprites.ts')
writeFileSync(outputPath, spritesTs, 'utf8')
console.log(`\nWrote sprites.ts to ${outputPath}`)
console.log(`\nSprite sheet dimensions: ${SHEET_W}×${SHEET_H}px, ${FRAME_COUNT} frames of ${FRAME_W}×${FRAME_H}px each`)
