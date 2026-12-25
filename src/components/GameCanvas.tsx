import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { GameAssetKey, GameHudStyle, GameRulesConfig } from '../types/lab';

export type GameCanvasMode = 'demo' | 'hero-test' | 'items-test' | 'play';

interface GameCanvasProps {
  mode?: GameCanvasMode;
  assetUrls: Record<GameAssetKey, string>;
  rules: GameRulesConfig;
  hudStyle: GameHudStyle;
  compact?: boolean;
  caption?: string;
  onRoundFinish?: (summary: {
    finalScore: number;
    livesLeft: number;
    outcome: 'win' | 'lose';
  }) => void;
}

type PlayState = 'TITLE_MENU' | 'PLAYING' | 'VICTORY' | 'GAME_OVER';

interface FallingItem {
  type: 'gift' | 'ice';
  x: number;
  y: number;
  vy: number;
  rotation: number;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), duration * 1000 + 80);
  } catch {
    // ignore audio block
  }
}

export function playLevelUpSound() {
  playTone(523.25, 0.12, 'triangle', 0.08);
  setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.08), 95);
  setTimeout(() => playTone(783.99, 0.14, 'triangle', 0.08), 190);
  setTimeout(() => playTone(1046.5, 0.28, 'triangle', 0.1), 290);
}

function drawHeartIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, filled: boolean) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 16;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(0, -2, -8, -5, -8, 1);
  ctx.bezierCurveTo(-8, 6, -2, 9, 0, 12);
  ctx.bezierCurveTo(2, 9, 8, 6, 8, 1);
  ctx.bezierCurveTo(8, -5, 0, -2, 0, 4);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = '#FB3B5B';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fill();
  }
  ctx.restore();
}

export function GameCanvas({
  mode = 'play',
  assetUrls,
  rules,
  hudStyle,
  compact = false,
  caption,
  onRoundFinish,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playState, setPlayState] = useState<PlayState>(
    mode === 'play' ? 'TITLE_MENU' : 'PLAYING',
  );
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hudNumbers, setHudNumbers] = useState({ score: 0, lives: rules.lives });

  const imgsRef = useRef<Record<GameAssetKey, HTMLImageElement | null>>({
    background: null,
    hero: null,
    gift: null,
    obstacle: null,
  });

  const simRef = useRef({
    playState: (mode === 'play' ? 'TITLE_MENU' : 'PLAYING') as PlayState,
    heroX: 250,
    score: 0,
    lives: rules.lives,
    items: [] as FallingItem[],
    spawnTick: 0,
    keys: { left: false, right: false },
    winText: rules.winMessage,
    flashText: '' as string,
    flashColor: '#06B8BE',
    flashTimer: 0,
    demoDir: 1,
    speedPulse: 0,
    lastSpeed: rules.speed,
  });

  const propsRef = useRef({ mode, rules, hudStyle, soundEnabled, onRoundFinish });
  propsRef.current = { mode, rules, hudStyle, soundEnabled, onRoundFinish };

  useEffect(() => {
    if (simRef.current.lastSpeed !== rules.speed) {
      simRef.current.lastSpeed = rules.speed;
      simRef.current.speedPulse = 36;
    }
  }, [rules.speed]);

  // Keep images updated whenever assetUrls change
  useEffect(() => {
    (['background', 'hero', 'gift', 'obstacle'] as GameAssetKey[]).forEach((key) => {
      const img = new Image();
      img.src = assetUrls[key];
      imgsRef.current[key] = img;
    });
  }, [assetUrls]);

  // Reset when mode changes
  useEffect(() => {
    const initial: PlayState = mode === 'play' ? 'TITLE_MENU' : 'PLAYING';
    simRef.current.playState = initial;
    simRef.current.score = 0;
    simRef.current.lives = rules.lives;
    simRef.current.items = [];
    setPlayState(initial);
    setHudNumbers({ score: 0, lives: rules.lives });
  }, [mode, rules.lives]);

  const startOrRestartRound = () => {
    const r = propsRef.current.rules;
    const pickedWin =
      r.bonusMessages && r.bonusMessages.length > 0
        ? r.bonusMessages[Math.floor(Math.random() * r.bonusMessages.length)]
        : r.winMessage;
    simRef.current.playState = 'PLAYING';
    simRef.current.score = 0;
    simRef.current.lives = r.lives;
    simRef.current.heroX = 250;
    simRef.current.items = [];
    simRef.current.spawnTick = 12;
    simRef.current.winText = pickedWin;
    simRef.current.flashTimer = 0;
    setPlayState('PLAYING');
    setHudNumbers({ score: 0, lives: r.lives });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        simRef.current.keys.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        simRef.current.keys.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        simRef.current.keys.left = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        simRef.current.keys.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const W = 500;
    const H = 600;

    const tick = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.4, (now - lastTime) / 16.6667));
      lastTime = now;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const s = simRef.current;
        const { mode: curMode, rules: r, hudStyle: hud, soundEnabled: sfx, onRoundFinish: finishCb } =
          propsRef.current;

        if (s.playState === 'PLAYING') {
          const step = Math.max(2.5, r.speed * 1.15) * dt;
          if (curMode === 'demo') {
            const demoStep = (0.7 + r.speed * 0.65) * dt;
            s.heroX += s.demoDir * demoStep;
            if (s.heroX > W - 64) s.demoDir = -1;
            if (s.heroX < 64) s.demoDir = 1;
          } else {
            if (s.keys.left) s.heroX -= step;
            if (s.keys.right) s.heroX += step;
            s.heroX = Math.max(46, Math.min(W - 46, s.heroX));
          }

          // Spawn items crisply (~every 22 frames) and fall at energetic arcade speed
          if (curMode !== 'hero-test') {
            s.spawnTick += dt;
            if (s.spawnTick >= 22) {
              s.spawnTick = 0;
              const isGift = curMode === 'items-test' ? s.items.length % 2 === 0 : Math.random() < 0.68;
              s.items.push({
                type: isGift ? 'gift' : 'ice',
                x: 42 + Math.random() * (W - 84),
                y: -28,
                vy: 5.2 + Math.random() * 2.4 + r.speed * 0.28,
                rotation: (Math.random() - 0.5) * 0.25,
              });
            }

            for (let i = s.items.length - 1; i >= 0; i--) {
              const it = s.items[i];
              it.y += it.vy * dt;

              if (curMode === 'play' || curMode === 'demo') {
                if (it.y > 470 && it.y < 555 && Math.abs(it.x - s.heroX) < 52) {
                  if (it.type === 'gift') {
                    const pts =
                      r.comboEnabled && s.score >= 30 ? Math.max(20, r.giftPoints * 2) : r.giftPoints;
                    if (curMode === 'play') {
                      s.score += pts;
                      setHudNumbers({ score: s.score, lives: s.lives });
                      if (sfx) playTone(660, 0.12, 'triangle', 0.08);
                    }
                    s.flashText = `+${pts}`;
                    s.flashColor = '#F4C914';
                    s.flashTimer = 28;
                  } else {
                    if (curMode === 'play') {
                      s.lives = Math.max(0, s.lives - r.obstaclePenalty);
                      setHudNumbers({ score: s.score, lives: s.lives });
                      if (sfx) playTone(180, 0.18, 'sawtooth', 0.06);
                    }
                    s.flashText = `-${r.obstaclePenalty} жизнь`;
                    s.flashColor = '#FB7185';
                    s.flashTimer = 28;
                  }
                  s.items.splice(i, 1);

                  if (curMode === 'play') {
                    if (s.score >= r.targetScore) {
                      s.playState = 'VICTORY';
                      setPlayState('VICTORY');
                      if (sfx) {
                        playTone(523, 0.14, 'triangle', 0.08);
                        setTimeout(() => playTone(659, 0.14, 'triangle', 0.08), 110);
                        setTimeout(() => playTone(784, 0.22, 'triangle', 0.09), 220);
                      }
                      finishCb?.({
                        finalScore: s.score,
                        livesLeft: s.lives,
                        outcome: 'win',
                      });
                    } else if (s.lives <= 0) {
                      s.playState = 'GAME_OVER';
                      setPlayState('GAME_OVER');
                      finishCb?.({
                        finalScore: s.score,
                        livesLeft: 0,
                        outcome: 'lose',
                      });
                    }
                  }
                  continue;
                }
              }

              if (it.y > H + 40) {
                s.items.splice(i, 1);
              }
            }
          }
        }

        // Draw Background
        const bgImg = imgsRef.current.background;
        if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
          ctx.drawImage(bgImg, 0, 0, W, H);
        } else {
          ctx.fillStyle = '#182834';
          ctx.fillRect(0, 0, W, H);
        }

        // HUD Bar
        if (hud.hudBgScrim) {
          ctx.fillStyle = 'rgba(18, 28, 38, 0.78)';
          ctx.fillRect(0, 0, W, 56);
        }
        ctx.font = '700 17px Manrope, system-ui, sans-serif';
        ctx.fillStyle = hud.hudTextColor;
        ctx.textAlign = 'left';
        const titleStr = (r.title || 'Ловец подарков').slice(0, 20);
        ctx.fillText(titleStr, 16, 35);

        const shownScore = curMode === 'play' ? s.score : 20;
        const shownLives = curMode === 'play' ? Math.max(0, s.lives) : r.lives;

        // Draw crisp visual hearts in top-right corner + target score
        const heartsCount = Math.min(5, Math.max(0, shownLives));
        const heartSpacing = 20;
        const heartsRightX = W - 18;
        for (let h = 0; h < heartsCount; h++) {
          drawHeartIcon(ctx, heartsRightX - h * heartSpacing, 25, 16, true);
        }
        if (shownLives > 5) {
          ctx.font = '700 13px Manrope, system-ui, sans-serif';
          ctx.fillStyle = '#FB3B5B';
          ctx.textAlign = 'right';
          ctx.fillText(`+${shownLives - 5}`, heartsRightX - 5 * heartSpacing + 4, 34);
        }

        const scoreRightX =
          shownLives > 5
            ? heartsRightX - 5 * heartSpacing - 22
            : heartsRightX - Math.max(1, heartsCount) * heartSpacing - 8;
        ctx.textAlign = 'right';
        ctx.fillStyle = hud.hudAccentColor;
        ctx.font = '700 16px Manrope, system-ui, sans-serif';
        ctx.fillText(`${shownScore}/${r.targetScore}`, scoreRightX, 34);

        // Falling items
        if (curMode !== 'hero-test') {
          s.items.forEach((it) => {
            const spr = it.type === 'gift' ? imgsRef.current.gift : imgsRef.current.obstacle;
            if (spr && spr.complete && spr.naturalWidth > 0) {
              ctx.save();
              ctx.translate(it.x, it.y);
              ctx.rotate(it.rotation);
              ctx.drawImage(spr, -27, -27, 54, 54);
              ctx.restore();
            }
          });
        }

        // Hero catcher (bounces & wiggles faster with speed!)
        const heroImg = imgsRef.current.hero;
        if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
          if (s.speedPulse > 0) s.speedPulse--;
          const isDemo = curMode === 'demo';
          const hop = isDemo
            ? Math.abs(Math.sin(now * (0.005 + r.speed * 0.0022))) * (2 + r.speed * 0.7)
            : 0;
          const jitterX =
            s.speedPulse > 0 ? Math.sin(now * 0.06) * Math.min(8, 2 + r.speed * 0.5) : 0;
          const tilt = isDemo
            ? Math.sin(now * (0.006 + r.speed * 0.0025)) * Math.min(0.14, 0.03 + r.speed * 0.009)
            : 0;

          ctx.save();
          ctx.translate(s.heroX + jitterX, 530 - hop);
          ctx.rotate(tilt);
          ctx.drawImage(heroImg, -46, -46, 92, 92);
          ctx.restore();

          if (s.speedPulse > 0) {
            ctx.save();
            ctx.font = '800 15px Manrope, system-ui, sans-serif';
            ctx.fillStyle = '#F4C914';
            ctx.textAlign = 'center';
            ctx.fillText(`⚡ скорость ${r.speed}`, s.heroX, 462 - hop);
            ctx.restore();
          }
        }

        // Floating catch popup
        if (s.flashTimer > 0) {
          s.flashTimer--;
          ctx.save();
          ctx.globalAlpha = Math.min(1, s.flashTimer / 14);
          ctx.font = '800 20px Manrope, system-ui, sans-serif';
          ctx.fillStyle = s.flashColor;
          ctx.textAlign = 'center';
          ctx.fillText(s.flashText, s.heroX, 468 - (28 - s.flashTimer));
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (simRef.current.playState !== 'PLAYING' || mode === 'demo') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 500;
    simRef.current.heroX = Math.max(46, Math.min(454, x));
  };

  const nudgeHero = (delta: number) => {
    simRef.current.heroX = Math.max(46, Math.min(454, simRef.current.heroX + delta));
  };

  return (
    <div className="flex flex-col items-center gap-2.5 w-full">
      <div
        className={`relative w-full ${
          compact ? 'max-w-[330px]' : 'max-w-[390px]'
        } aspect-[5/6] rounded-2xl overflow-hidden border border-[#C6DAE6] bg-[#182834] shadow-md select-none`}
      >
        <canvas
          ref={canvasRef}
          width={500}
          height={600}
          onPointerMove={handlePointerMove}
          className="h-full w-full block touch-none cursor-crosshair"
        />

        {/* Sound toggle in play mode */}
        {mode === 'play' && (
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            className="absolute bottom-3 right-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#182834]/80 text-white hover:bg-[#182834] cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        )}

        {/* Title Menu / Victory / Game Over Overlays */}
        {mode === 'play' && playState !== 'PLAYING' && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#101E29]/75 backdrop-blur-[2px] p-5 text-center">
            <div className="w-full max-w-[290px] rounded-2xl border border-[#2D4759] bg-[#182834] p-5 text-white space-y-3.5 shadow-xl">
              <p className="text-[12px] font-semibold text-[#F4C914]">
                {playState === 'TITLE_MENU'
                  ? 'Живой тест игры'
                  : playState === 'VICTORY'
                    ? `Счёт ${hudNumbers.score} из ${rules.targetScore}`
                    : `Осталось жизней: ${hudNumbers.lives}`}
              </p>
              <h4 className="font-display text-[20px] font-bold leading-tight">
                {playState === 'TITLE_MENU'
                  ? rules.title
                  : playState === 'VICTORY'
                    ? 'Победа!'
                    : 'Игра окончена'}
              </h4>
              <p className="text-[13px] leading-relaxed text-[#D7E6EE]">
                {playState === 'TITLE_MENU'
                  ? `Лови подарки (+${rules.giftPoints}), избегай льдинок (-${rules.obstaclePenalty} жизнь). Цель: ${rules.targetScore} очков.`
                  : playState === 'VICTORY'
                    ? simRef.current.winText
                    : rules.loseMessage}
              </p>
              <button
                type="button"
                onClick={startOrRestartRound}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#06B8BE] px-4 py-2.5 text-[14px] font-bold text-[#10262B] hover:bg-[#05A1A6] transition-colors cursor-pointer"
              >
                {playState === 'TITLE_MENU' ? (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Запустить игру
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Сыграть ещё раз
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Touch / Click arrows for hero movement */}
      {(mode === 'hero-test' || (mode === 'play' && playState === 'PLAYING')) && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => nudgeHero(-42)}
            aria-label="Сдвинуть героя влево"
            className="inline-flex items-center gap-1 rounded-lg border border-[#D0E1EC] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#182834] hover:bg-[#E1EFF6] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Влево
          </button>
          <span className="text-[12px] text-[#546775]">или стрелки ← → / мышка</span>
          <button
            type="button"
            onClick={() => nudgeHero(42)}
            aria-label="Сдвинуть героя вправо"
            className="inline-flex items-center gap-1 rounded-lg border border-[#D0E1EC] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#182834] hover:bg-[#E1EFF6] cursor-pointer"
          >
            Вправо
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {caption && <p className="text-[12px] text-[#546775] text-center max-w-[36ch]">{caption}</p>}
    </div>
  );
}
