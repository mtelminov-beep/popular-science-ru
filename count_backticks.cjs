const fs = require('fs');

const code = fs.readFileSync('server.ts', 'utf8');
const lines = code.split('\n');

let backtickCount = 0;
let lastUnclosedLine = -1;

for (let i = 0; i < 1345; i++) {
  const line = lines[i];
  for (let j = 0; j < line.length; j++) {
    if (line[j] === '`' && (j === 0 || line[j - 1] !== '\\')) {
      backtickCount++;
      // console.log(`Backtick #${backtickCount} at line ${i + 1}:${j + 1}`);
    }
  }
}

console.log(`Total backticks before line 1345: ${backtickCount}`);
if (backtickCount % 2 !== 0) {
  console.log('ODD NUMBER OF BACKTICKS! There is an unclosed template string before line 1345!');
} else {
  console.log('Even number of backticks before line 1345.');
}
