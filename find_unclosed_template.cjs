const fs = require('fs');

const code = fs.readFileSync('server.ts', 'utf8');
const lines = code.split('\n');

let open = false;
let openLine = -1;

for (let i = 0; i < 1345; i++) {
  const line = lines[i];
  for (let j = 0; j < line.length; j++) {
    if (line[j] === '`' && (j === 0 || line[j - 1] !== '\\')) {
      if (!open) {
        open = true;
        openLine = i + 1;
      } else {
        open = false;
        // console.log(`Template matched: lines ${openLine} to ${i + 1}`);
      }
    }
  }
}

if (open) {
  console.log(`UNCLOSED TEMPLATE STRING STARTED AT LINE ${openLine}!`);
} else {
  console.log('All templates matched!');
}
