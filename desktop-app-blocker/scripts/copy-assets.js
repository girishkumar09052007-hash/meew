const fs = require('fs');
const path = require('path');

/**
 * Recursively copy directory
 */
function copyDir(src, dest) {
  // Create destination directory if it doesn't exist
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  // Read source directory
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Copy file
 */
function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  fs.copyFileSync(src, dest);
}

// Copy HTML files
console.log('Copying HTML files...');

// Copy test HTML if exists
if (fs.existsSync('src/renderer/test.html')) {
  copyFile(
    'src/renderer/test.html',
    'dist/renderer/test.html'
  );
}

// Copy overlay HTML if exists
if (fs.existsSync('src/renderer/overlay/index.html')) {
  copyFile(
    'src/renderer/overlay/index.html',
    'dist/renderer/overlay/index.html'
  );
}

// Copy settings HTML if exists
if (fs.existsSync('src/renderer/settings/index.html')) {
  copyFile(
    'src/renderer/settings/index.html',
    'dist/renderer/settings/index.html'
  );
}

// Copy CSS files
console.log('Copying CSS files...');

// Copy overlay CSS if exists
if (fs.existsSync('src/renderer/overlay/styles.css')) {
  copyFile(
    'src/renderer/overlay/styles.css',
    'dist/renderer/overlay/styles.css'
  );
}

// Copy settings CSS if exists
if (fs.existsSync('src/renderer/settings/styles.css')) {
  copyFile(
    'src/renderer/settings/styles.css',
    'dist/renderer/settings/styles.css'
  );
}

// Copy shared CSS if exists
if (fs.existsSync('src/renderer/shared/disable-challenge/styles.css')) {
  copyFile(
    'src/renderer/shared/disable-challenge/styles.css',
    'dist/renderer/shared/disable-challenge/styles.css'
  );
}

if (fs.existsSync('src/renderer/shared/disable-challenge/steps/breathing-step.css')) {
  copyFile(
    'src/renderer/shared/disable-challenge/steps/breathing-step.css',
    'dist/renderer/shared/disable-challenge/steps/breathing-step.css'
  );
}

// Copy assets directory
console.log('Copying assets...');
if (fs.existsSync('assets')) {
  copyDir('assets', 'dist/assets');
}

console.log('Asset copying complete!');
