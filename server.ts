import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_ROOT_FILES = [
  '.env.example',
  '.gitignore',
  'index.html',
  'metadata.json',
  'package.json',
  'package-lock.json',
  'server.ts',
  'tsconfig.json',
  'vite.config.ts',
];

const GUIDE_TEXT = `따솜따솜 소개 페이지 - 웹서버 업로드 및 사용 안내
==================================================

1. 다른 웹서버(카페24, 닷홈, 아파치, Nginx, 깃허브 페이지, Netlify 등)에 바로 올릴 때
   - [웹서버_업로드용_정적파일] 폴더 안에 들어 있는 모든 파일과 폴더(index.html, assets 등)를
     웹서버의 공개 폴더(public_html, www, root 등)에 그대로 업로드하시면 됩니다.
   - 별도의 Node.js 설치나 빌드 과정 없이 바로 홈페이지로 동작합니다.

2. 소스를 직접 수정하거나 개발 서버를 실행할 때
   - [전체_프로젝트_소스] 폴더에서 터미널을 열고 아래 명령어를 순서대로 실행하세요.
     1) npm install
     2) npm run dev   (개발 서버 실행)
     3) npm run build (웹서버 업로드용 파일 다시 생성 -> dist 폴더)
`;

let activeBuildPromise: Promise<void> | null = null;

async function ensureStaticDistBuilt(distDir: string): Promise<void> {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    return;
  }

  if (!activeBuildPromise) {
    activeBuildPromise = (async () => {
      const { build } = await import('vite');
      await build({
        root: __dirname,
        logLevel: 'silent',
      });
    })().finally(() => {
      activeBuildPromise = null;
    });
  }

  await activeBuildPromise;
}

function addDirectoryToZip(zipFolder: JSZip, sourceDir: string): void {
  if (!fs.existsSync(sourceDir)) {
    return;
  }

  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') {
      continue;
    }

    const fullPath = path.join(sourceDir, entry.name);
    if (entry.isDirectory()) {
      const childFolder = zipFolder.folder(entry.name);
      if (childFolder) {
        addDirectoryToZip(childFolder, fullPath);
      }
    } else if (entry.isFile()) {
      const content = fs.readFileSync(fullPath);
      zipFolder.file(entry.name, content);
    }
  }
}

async function startServer(): Promise<void> {
  const app = express();

  app.get('/api/download-project', async (_req, res) => {
    try {
      const distDir = path.join(__dirname, 'dist');
      await ensureStaticDistBuilt(distDir);

      const zip = new JSZip();

      // 1. 웹서버에 바로 올릴 수 있는 정적 빌드 파일
      const staticFolder = zip.folder('웹서버_업로드용_정적파일');
      if (staticFolder && fs.existsSync(distDir)) {
        addDirectoryToZip(staticFolder, distDir);
      }

      // 2. 전체 소스 파일 (보안을 위해 허용된 설정 파일과 src 폴더만 포함)
      const sourceFolder = zip.folder('전체_프로젝트_소스');
      if (sourceFolder) {
        for (const fileName of ALLOWED_ROOT_FILES) {
          const filePath = path.join(__dirname, fileName);
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            sourceFolder.file(fileName, fs.readFileSync(filePath));
          }
        }

        const srcDir = path.join(__dirname, 'src');
        const zipSrcFolder = sourceFolder.folder('src');
        if (zipSrcFolder && fs.existsSync(srcDir)) {
          addDirectoryToZip(zipSrcFolder, srcDir);
        }
      }

      // 3. 한국어 사용 안내서
      zip.file('사용안내.txt', GUIDE_TEXT);

      const archiveBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      const utf8Filename = encodeURIComponent('따솜따솜_소개페이지_전체파일.zip');
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="dasom-intro-project.zip"; filename*=UTF-8''${utf8Filename}`,
      );
      res.setHeader('Content-Length', archiveBuffer.length.toString());
      res.send(archiveBuffer);
    } catch (error) {
      console.error('Failed to create project zip archive:', error);
      res.status(500).json({ error: '압축 파일을 만드는 중 문제가 발생했습니다.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
