const fs = require('fs');

const code = fs.readFileSync('server.ts', 'utf8');
const lines = code.split('\n');

for (let i = 0; i < 1345; i++) {
  const line = lines[i];
  for (let j = 0; j < line.length; j++) {
    if (line[j] === '`' && (j === 0 || line[j - 1] !== '\\')) {
      console.log(`Line ${i + 1}:${j + 1}: ${line.trim().slice(0, 60)}`);
    }
  }
}
