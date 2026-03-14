#!/usr/bin/env node
// Script untuk generate PWA icons dari SVG
// Run: node generate-icons.js
// Requires: npm install sharp

const fs = require('fs')
const path = require('path')

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
  <circle cx="96" cy="96" r="96" fill="#00a884"/>
  <path d="M56 72h80v48a8 8 0 01-8 8H64l-16 16V80a8 8 0 018-8z" fill="white"/>
  <circle cx="76" cy="96" r="8" fill="#00a884"/>
  <circle cx="96" cy="96" r="8" fill="#00a884"/>
  <circle cx="116" cy="96" r="8" fill="#00a884"/>
</svg>`

// Write placeholder PNGs (in production use sharp or similar)
console.log('SVG content ready. Untuk generate PNG icons:')
console.log('1. Install sharp: npm install sharp')
console.log('2. Atau gunakan tools online: https://realfavicongenerator.net')
console.log('3. Simpan sebagai public/pwa-192x192.png dan public/pwa-512x512.png')

// For now, write SVG as fallback
fs.writeFileSync(path.join(__dirname, 'public', 'icon.svg'), svgContent)
console.log('✓ public/icon.svg created')
