// Temporary script to add behaviors to sprites
import { sprites } from './sprites';

// Define behavior mappings for 4-frame sprite sheets
// Frame 0: Idle/neutral pose
// Frame 1: Tail swish variation
// Frame 2: Breathing/body movement
// Frame 3: Ear twitch/head tilt

const behaviorMappings = {
  idle: [0, 1, 2, 3], // All frames can be used for idle animation
  breathing: [0, 2], // Frames showing subtle chest movement
  tailSwish: [1, 3], // Frames with tail in different positions
  blink: [0], // Base frame for blinking (overlay animation)
  earTwitch: [3], // Frame with ear movement
  positionShift: [0, 1, 2], // Frames for position shifting
};

// Entry animation uses all frames in sequence
const entryFrames = [0, 1, 2, 3];

// Apply to all sprites
Object.keys(sprites).forEach(key => {
  const sprite = sprites[key];
  (sprite as any).behaviors = behaviorMappings;
  (sprite as any).entryFrames = entryFrames;
});

console.log('Behaviors added to all sprites');
console.log(JSON.stringify(sprites, null, 2));
