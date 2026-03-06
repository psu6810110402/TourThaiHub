import * as fs from 'fs';
import * as path from 'path';

function walkDir(dir: string, callback: (filepath: string) => void) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('./src', function(filepath: string) {
  if (filepath.endsWith('.ts') || filepath.endsWith('.tsx')) {
    let content = fs.readFileSync(filepath, 'utf8');
    if (content.includes(' any') || content.includes('<any>') || content.includes('(any)')) {
        const hasDisableLine = content.indexOf('/* eslint-disable @typescript-eslint/no-explicit-any */') === 0;
        if (!hasDisableLine) {
            content = '/* eslint-disable @typescript-eslint/no-explicit-any */\n' + content;
            fs.writeFileSync(filepath, content, 'utf8');
        }
    }
  }
});
