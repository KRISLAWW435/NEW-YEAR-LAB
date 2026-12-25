import JSZip from 'jszip';
import { encodeHudStyleToken } from './designGenerator';
import type { GameAssetKey, GameHudStyle, GameRulesConfig } from '../types/lab';

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  triggerDownload(new Blob([content], { type: mime }), filename);
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  triggerDownload(dataUrlToBlob(dataUrl), filename);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function buildPlayableGameHtml(options: {
  rules: GameRulesConfig;
  hudStyle: GameHudStyle;
  assetUrls: Record<GameAssetKey, string>;
  authorName: string;
}): string {
  const safeConfig = JSON.stringify({
    title: options.rules.title,
    lives: options.rules.lives,
    speed: options.rules.speed,
    targetScore: options.rules.targetScore,
    giftPoints: options.rules.giftPoints,
    obstaclePenalty: options.rules.obstaclePenalty,
    winMessage: options.rules.winMessage,
    loseMessage: options.rules.loseMessage,
    bonusMessages: options.rules.bonusMessages,
    comboEnabled: options.rules.comboEnabled,
    hudStyle: options.hudStyle,
  });

  const safeAssets = JSON.stringify(options.assetUrls);

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(options.rules.title)} — NEW YEAR LAB</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding: 20px;
      background: #EDF5FA;
      color: #182834;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    }
    .wrap {
      width: min(460px, 100%);
      background: #fff;
      border: 1px solid #D0E1EC;
      border-radius: 20px;
      padding: 14px;
      box-shadow: 0 20px 44px rgba(24, 40, 52, 0.14);
    }
    canvas {
      display: block;
      width: 100%;
      aspect-ratio: 5 / 6;
      border-radius: 14px;
      touch-action: none;
      cursor: pointer;
    }
    .bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 10px;
      font-size: 13px;
      color: #546775;
    }
    button {
      background: #06B8BE;
      color: #10262B;
      border: none;
      border-radius: 10px;
      padding: 9px 16px;
      font-weight: 700;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <canvas id="game" width="500" height="600"></canvas>
    <div class="bar">
      <span>Управление: ← → или мышкой</span>
      <button id="restartBtn" type="button">Заново</button>
    </div>
  </div>
  <p style="font-size:13px;color:#546775;">NEW YEAR LAB · ${escapeHtml(options.authorName)}</p>

  <script>
    const CFG = ${safeConfig};
    const URLS = ${safeAssets};
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const imgs = {};
    ['background', 'hero', 'gift', 'obstacle'].forEach((k) => {
      const im = new Image();
      im.src = URLS[k];
      imgs[k] = im;
    });

    let state = 'MENU';
    let score = 0;
    let lives = CFG.lives;
    let heroX = 250;
    let items = [];
    let keys = { left: false, right: false };
    let spawnTimer = 0;
    let winText = CFG.winMessage;

    function resetGame() {
      score = 0;
      lives = CFG.lives;
      heroX = 250;
      items = [];
      spawnTimer = 0;
      if (CFG.bonusMessages && CFG.bonusMessages.length > 0) {
        winText = CFG.bonusMessages[Math.floor(Math.random() * CFG.bonusMessages.length)];
      } else {
        winText = CFG.winMessage;
      }
      state = 'PLAYING';
    }

    document.getElementById('restartBtn').addEventListener('click', resetGame);
    canvas.addEventListener('click', () => {
      if (state !== 'PLAYING') resetGame();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (state !== 'PLAYING') return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      heroX = Math.max(46, Math.min(canvas.width - 46, x));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
      if (e.key === ' ' && state !== 'PLAYING') resetGame();
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    });

    function loop() {
      if (state === 'PLAYING') {
        const move = Math.max(5, CFG.speed * 1.15);
        if (keys.left) heroX -= move;
        if (keys.right) heroX += move;
        heroX = Math.max(46, Math.min(canvas.width - 46, heroX));

        spawnTimer++;
        if (spawnTimer > 22) {
          spawnTimer = 0;
          const isGift = Math.random() < 0.68;
          items.push({
            type: isGift ? 'gift' : 'ice',
            x: 40 + Math.random() * (canvas.width - 80),
            y: -30,
            vy: 5.2 + Math.random() * 2.4 + (CFG.speed * 0.28)
          });
        }

        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.y += it.vy;
          if (it.y > 475 && it.y < 555 && Math.abs(it.x - heroX) < 52) {
            if (it.type === 'gift') {
              const pts = (CFG.comboEnabled && score >= 30) ? Math.max(20, CFG.giftPoints * 2) : CFG.giftPoints;
              score += pts;
            } else {
              lives -= CFG.obstaclePenalty;
            }
            items.splice(i, 1);
            if (score >= CFG.targetScore) state = 'WIN';
            else if (lives <= 0) state = 'LOSE';
            continue;
          }
          if (it.y > canvas.height + 40) items.splice(i, 1);
        }
      }

      if (imgs.background.complete) ctx.drawImage(imgs.background, 0, 0, canvas.width, canvas.height);
      if (CFG.hudStyle.hudBgScrim) {
        ctx.fillStyle = 'rgba(18, 28, 38, 0.72)';
        ctx.fillRect(0, 0, canvas.width, 58);
      }

      ctx.font = '700 18px system-ui, sans-serif';
      ctx.fillStyle = CFG.hudStyle.hudTextColor;
      ctx.textAlign = 'left';
      ctx.fillText(CFG.title, 16, 36);
      ctx.textAlign = 'right';
      ctx.fillStyle = CFG.hudStyle.hudAccentColor;
      ctx.fillText('Очки: ' + score + ' / ' + CFG.targetScore + '   Жизни: ' + Math.max(0, lives), canvas.width - 16, 36);

      items.forEach((it) => {
        const im = it.type === 'gift' ? imgs.gift : imgs.obstacle;
        if (im.complete) ctx.drawImage(im, it.x - 26, it.y - 26, 52, 52);
      });

      if (imgs.hero.complete) ctx.drawImage(imgs.hero, heroX - 46, 484, 92, 92);

      if (state !== 'PLAYING') {
        ctx.fillStyle = 'rgba(16, 28, 38, 0.76)';
        ctx.fillRect(36, 180, canvas.width - 72, 210);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = '700 24px system-ui, sans-serif';
        ctx.fillText(
          state === 'MENU' ? CFG.title : state === 'WIN' ? 'Победа!' : 'Игра окончена',
          canvas.width / 2,
          245
        );
        ctx.font = '500 15px system-ui, sans-serif';
        ctx.fillStyle = '#E5F2F6';
        ctx.fillText(
          state === 'MENU' ? 'Нажми на экран, чтобы начать' : state === 'WIN' ? winText : CFG.loseMessage,
          canvas.width / 2,
          286
        );
        ctx.fillStyle = '#F4C914';
        ctx.font = '700 16px system-ui, sans-serif';
        ctx.fillText(state === 'MENU' ? '▶ Играть' : '↻ Сыграть ещё раз', canvas.width / 2, 342);
      }

      requestAnimationFrame(loop);
    }
    loop();
  </script>
</body>
</html>`;
}

export async function downloadDesignerPackZip(options: {
  assetUrls: Record<GameAssetKey, string>;
  hudStyle: GameHudStyle;
}): Promise<void> {
  const zip = new JSZip();
  zip.file('01_game_background.png', dataUrlToBlob(options.assetUrls.background));
  zip.file('02_hero.png', dataUrlToBlob(options.assetUrls.hero));
  zip.file('03_gift.png', dataUrlToBlob(options.assetUrls.gift));
  zip.file('04_obstacle.png', dataUrlToBlob(options.assetUrls.obstacle));
  zip.file('style_code.txt', encodeHudStyleToken(options.hudStyle));
  zip.file(
    'CHITAY_MENYA.txt',
    `NEW YEAR LAB — Комплект графики для Figma и разработчика
=======================================================

1. 01_game_background.png — фон арены (нижний слой).
2. 02_hero.png            — главный герой-ловец (прозрачный PNG).
3. 03_gift.png            — полезный предмет, даёт очки (прозрачный PNG).
4. 04_obstacle.png        — препятствие, отнимает жизнь (прозрачный PNG).
5. style_code.txt         — Код стиля для вставки на сайте разработчика: ${encodeHudStyleToken(options.hudStyle)}

Загрузите эти 4 картинки на свою страницу в профиле Figma и передайте партнёру!
`,
  );
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, 'new-year-game-design-pack.zip');
}

export async function downloadDeveloperGameZip(options: {
  pythonScript: string;
  gameHtml: string;
  assetUrls: Record<GameAssetKey, string>;
  authorName: string;
}): Promise<void> {
  const zip = new JSZip();
  zip.file('game.html', options.gameHtml);
  zip.file('game_logic.py', options.pythonScript);
  zip.file('assets/01_game_background.png', dataUrlToBlob(options.assetUrls.background));
  zip.file('assets/02_hero.png', dataUrlToBlob(options.assetUrls.hero));
  zip.file('assets/03_gift.png', dataUrlToBlob(options.assetUrls.gift));
  zip.file('assets/04_obstacle.png', dataUrlToBlob(options.assetUrls.obstacle));
  zip.file(
    'README.txt',
    `NEW YEAR LAB — Готовая новогодняя игра
====================================
Автор: ${options.authorName}

- game.html     — откройте двойным кликом в любом браузере и играйте!
- game_logic.py — ваш Python-код с настройками и условиями игры.
- assets/       — 4 PNG-картинки игры.
`,
  );
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, 'new-year-catcher-game.zip');
}
