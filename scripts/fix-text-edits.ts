import fs from 'fs';
import path from 'path';

const replacements = [
  // Exact phrase requested
  { search: /Moshiach & Era of Redemption/g, replace: "Messiah & Redemption" },
  { search: /Moshiach and Era of Redemption/g, replace: "Messiah & Redemption" },
  { search: /Messiah & Era of Redemption/g, replace: "Messiah & Redemption" },
  { search: /Messiah and Era of Redemption/g, replace: "Messiah & Redemption" },
  
  // Variations with different word orders or separators
  { search: /Era of Redemption & Messiah/g, replace: "Messiah & Redemption" },
  { search: /Era of Redemption and Messiah/g, replace: "Messiah & Redemption" },
  
  // All caps variations
  { search: /MOSHIACH & ERA OF REDEMPTION/g, replace: "MESSIAH & REDEMPTION" },
  { search: /MOSHIACH AND ERA OF REDEMPTION/g, replace: "MESSIAH & REDEMPTION" },
  { search: /ERA OF REDEMPTION & MOSHIACH/g, replace: "MESSIAH & REDEMPTION" },
];

function getAllFiles(dir: string, fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir);
  files.forEach((file) => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'dist') {
        getAllFiles(filePath, fileList);
      }
    } else {
      if (/\.(tsx|ts|html|xml|txt|md)$/.test(file)) {
        fileList.push(filePath);
      }
    }
  });
  return fileList;
}

const filesToProcess = getAllFiles(process.cwd());

for (const file of filesToProcess) {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  for (const r of replacements) {
    content = content.replace(r.search, r.replace);
  }
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log(`Processed ${file}`);
  }
}
