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

const balls = [
  {
    x: Math.floor(width / 3),
    y: Math.floor(height / 3),
    dx: 1,
    dy: 1,
    color: '\x1b[33m', // yellow
  },
  {
    x: Math.floor((width * 2) / 3),
    y: Math.floor((height * 2) / 3),
    dx: -1,
    dy: -1,
    color: '\x1b[36m', // cyan
  },
];

const ballChars = ['○', '◐', '●', '◑'];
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

  // Draw each ball (with spin animation, offset so they spin out of sync)
  for (let i = 0; i < balls.length; i++) {
    const b = balls[i];
    const char = ballChars[(frame + i * 2) % ballChars.length];
    process.stdout.write(`\x1b[${b.y};${b.x}H${b.color}${char}\x1b[0m`);
  }

  // Draw "physics" info
  const info = ` b1:(${balls[0].dx > 0 ? '+' : ''}${balls[0].dx},${balls[0].dy > 0 ? '+' : ''}${balls[0].dy}) b2:(${balls[1].dx > 0 ? '+' : ''}${balls[1].dx},${balls[1].dy > 0 ? '+' : ''}${balls[1].dy}) | frame: ${frame} `;
  process.stdout.write(`\x1b[${height - 1};3H\x1b[90m${info}\x1b[0m`);
}

function update() {
  for (const b of balls) {
    b.x += b.dx;
    b.y += b.dy;

    // Bounce off walls
    if (b.x <= 2 || b.x >= width - 1) {
      b.dx *= -1;
      b.x = Math.max(2, Math.min(width - 1, b.x));
    }
    if (b.y <= 2 || b.y >= height - 1) {
      b.dy *= -1;
      b.y = Math.max(2, Math.min(height - 1, b.y));
    }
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
