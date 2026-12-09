import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const INCLUDE_PATHS = ['index.html', 'styles', 'src', 'assets'];

function copyRecursive(srcPath, destPath, manifest) {
  const stats = fs.statSync(srcPath);
  if (stats.isDirectory()) {
    fs.mkdirSync(destPath, { recursive: true });
    for (const entry of fs.readdirSync(srcPath)) {
      if (entry === '.gitkeep') continue;
      copyRecursive(path.join(srcPath, entry), path.join(destPath, entry), manifest);
    }
    return;
  }

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  let content = fs.readFileSync(srcPath);

  if (srcPath.endsWith('.css')) {
    // Strip CSS comments and collapse extra blank lines for compact production CSS
    const text = content
      .toString('utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    content = Buffer.from(text + '\n', 'utf8');
  }

  fs.writeFileSync(destPath, content);
  if (destPath.endsWith('.js')) {
    execFileSync(process.execPath, ['--check', destPath], { stdio: 'pipe' });
  }
  manifest.push({
    file: path.relative(DIST_DIR, destPath).replace(/\\/g, '/'),
    bytes: content.length
  });
}

function build() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const manifest = [];
  for (const rel of INCLUDE_PATHS) {
    const src = path.join(ROOT_DIR, rel);
    if (fs.existsSync(src)) {
      copyRecursive(src, path.join(DIST_DIR, rel), manifest);
    }
  }

  const totalBytes = manifest.reduce((sum, entry) => sum + entry.bytes, 0);
  console.log(`Built G1531: Crucible Centrifuge into dist/ (${manifest.length} files, ${totalBytes} bytes).`);
}

build();
