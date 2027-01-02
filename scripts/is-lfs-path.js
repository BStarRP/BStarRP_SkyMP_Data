const fs = require('fs');
const path = require('path');

// The patch uses both extension rules and individual large files.
const extensions = new Set();
const files = new Set();
if (fs.existsSync('.gitattributes')) {
  for (const line of fs.readFileSync('.gitattributes', 'utf8').split(/\r?\n/)) {
    const [pattern, ...attrs] = line.trim().split(/\s+/);
    if (pattern.startsWith('#') || !attrs.includes('filter=lfs')) continue;
    if (pattern.startsWith('*.')) extensions.add(pattern.slice(1).toLowerCase());
    else files.add(pattern.replace(/^\//, ''));
  }
}

module.exports = (file) => files.has(file) || extensions.has(path.extname(file).toLowerCase());
