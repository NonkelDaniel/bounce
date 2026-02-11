#!/usr/bin/env node

/**
 * bounce — a terminal ASCII ball animation
 * Quirky, pointless, and weirdly satisfying.
 */

const process = require('process');

// Hide cursor
process.stdout.write('\x1b[?25l');

// Cleanup on exit
process.on('exit', () => {
  process.stdout.write('\x1b[?25h');
});
process.on('SIGINT', () => {
  process.stdout.write('\x1b[?25h\n');
  process.exit(0);
});

const width = process.stdout.columns || 80;
const height = process.stdout.rows || 24;

let x = Math.floor(width / 2);
let y = Math.floor(height / 2);
let dx = 1;
let dy = 1;

const ball = ['○', '◐', '●', '◑'];
let frame = 0;

function clear() {
  process.stdout.write('\x1b[2J\x1b[H');
}

function draw() {
  clear();
  
  // Draw border
  const top = '╔' + '═'.repeat(width - 2) + '╗';
  const bottom = '╚' + '═'.repeat(width - 2) + '╝';
  
  process.stdout.write('\x1b[1;1H' + top);
  for (let i = 2; i < height; i++) {
    process.stdout.write(`\x1b[${i};1H║` + ' '.repeat(width - 2) + '║');
  }
  process.stdout.write(`\x1b[${height};1H` + bottom);
  
  // Draw ball (with spin animation)
  const char = ball[frame % ball.length];
  process.stdout.write(`\x1b[${y};${x}H\x1b[33m${char}\x1b[0m`);
  
  // Draw "physics" info
  const info = ` velocity: (${dx > 0 ? '+' : ''}${dx}, ${dy > 0 ? '+' : ''}${dy}) | frame: ${frame} `;
  process.stdout.write(`\x1b[${height - 1};3H\x1b[90m${info}\x1b[0m`);
}

function update() {
  x += dx;
  y += dy;
  
  // Bounce off walls
  if (x <= 2 || x >= width - 1) {
    dx *= -1;
    x = Math.max(2, Math.min(width - 1, x));
  }
  if (y <= 2 || y >= height - 1) {
    dy *= -1;
    y = Math.max(2, Math.min(height - 1, y));
  }
  
  frame++;
}

// Main loop
setInterval(() => {
  draw();
  update();
}, 80);

// Initial draw
draw();
