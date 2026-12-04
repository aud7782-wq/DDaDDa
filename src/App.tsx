/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Download, Loader2 } from 'lucide-react';
import cherryBlossomBg from './assets/images/cherry_blossom_bg_1796266444159.jpg';
import dasomLogo from './assets/images/dasom_sakura_pencil_logo_1796266445379.jpg';

const BACKGROUND_IMAGE_PATH = cherryBlossomBg;
const LOGO_IMAGE_PATH = dasomLogo;

interface Petal {
  id: number;
  startX: number;
  driftX: number;
  startY: number;
  endY: number;
  rotateStart: number;
  rotateEnd: number;
  scale: number;
  duration: number;
  delay: number;
  color: string;
}

interface AmbientPetal {
  id: number;
  leftPercent: number;
  swayPx: number;
  driftPx: number;
  durationSec: number;
  delaySec: number;
  sizePx: number;
  color: string;
}

const PETAL_COLORS = ['#FADCE4', '#F7C2D0', '#FDE8EE', '#F4AFC2', '#FFF0F5'];

const AMBIENT_PETALS: AmbientPetal[] = [
  { id: 1, leftPercent: 6, swayPx: 42, driftPx: -24, durationSec: 11.5, delaySec: -2.0, sizePx: 18, color: '#FADCE4' },
  { id: 2, leftPercent: 14, swayPx: -36, driftPx: 28, durationSec: 13.0, delaySec: -7.5, sizePx: 22, color: '#F7C2D0' },
  { id: 3, leftPercent: 22, swayPx: 48, driftPx: 18, durationSec: 10.2, delaySec: -4.2, sizePx: 16, color: '#FDE8EE' },
  { id: 4, leftPercent: 31, swayPx: -44, driftPx: -20, durationSec: 12.4, delaySec: -9.1, sizePx: 20, color: '#F4AFC2' },
  { id: 5, leftPercent: 39, swayPx: 34, driftPx: 30, durationSec: 14.0, delaySec: -1.4, sizePx: 17, color: '#FFF0F5' },
  { id: 6, leftPercent: 48, swayPx: -38, driftPx: 22, durationSec: 11.0, delaySec: -6.3, sizePx: 21, color: '#FADCE4' },
  { id: 7, leftPercent: 56, swayPx: 52, driftPx: -18, durationSec: 12.8, delaySec: -10.2, sizePx: 19, color: '#F7C2D0' },
  { id: 8, leftPercent: 64, swayPx: -30, driftPx: -34, durationSec: 10.6, delaySec: -3.5, sizePx: 15, color: '#FDE8EE' },
  { id: 9, leftPercent: 72, swayPx: 40, driftPx: 26, durationSec: 13.6, delaySec: -8.4, sizePx: 22, color: '#F4AFC2' },
  { id: 10, leftPercent: 80, swayPx: -46, driftPx: 14, durationSec: 11.8, delaySec: -5.1, sizePx: 18, color: '#FADCE4' },
  { id: 11, leftPercent: 88, swayPx: 32, driftPx: -28, durationSec: 12.2, delaySec: -11.0, sizePx: 20, color: '#F7C2D0' },
  { id: 12, leftPercent: 94, swayPx: -35, driftPx: -22, durationSec: 10.8, delaySec: -2.8, sizePx: 17, color: '#FFF0F5' },
  { id: 13, leftPercent: 18, swayPx: 30, driftPx: -16, durationSec: 14.6, delaySec: -12.2, sizePx: 19, color: '#FDE8EE' },
  { id: 14, leftPercent: 44, swayPx: -50, driftPx: 16, durationSec: 13.2, delaySec: -4.9, sizePx: 16, color: '#F4AFC2' },
  { id: 15, leftPercent: 68, swayPx: 38, driftPx: -24, durationSec: 11.4, delaySec: -7.1, sizePx: 21, color: '#FADCE4' },
  { id: 16, leftPercent: 84, swayPx: -40, driftPx: 20, durationSec: 14.2, delaySec: -9.8, sizePx: 18, color: '#F7C2D0' },
];

function SakuraPetalSvg({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 21 C7.5 17 5.5 11.5 7.4 6.8 C8.1 5 9.4 3.8 10.6 3.5 L12 6.2 L13.4 3.5 C14.6 3.8 15.9 5 16.6 6.8 C18.5 11.5 16.5 17 12 21 Z"
        fill={color}
        stroke="#D28298"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FlutteringPetalsIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      aria-hidden="true"
      className="shrink-0 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-105"
    >
      {/* 다섯 잎 끝이 살짝 갈라진 작은 벚꽃 */}
      <g transform="translate(11 15)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <path
            key={angle}
            d="M0 0 C-2.2 -2.8 -2.8 -6 -1.4 -7.3 L0 -6.1 L1.4 -7.3 C2.8 -6 2.2 -2.8 0 0 Z"
            fill="#FADCE4"
            stroke="#C76D85"
            strokeWidth="1.05"
            strokeLinejoin="round"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle cx="0" cy="0" r="1.7" fill="#E38CA3" />
      </g>
      {/* 바람에 날리는 벚꽃잎들 */}
      <path
        d="M22.2 6.2 C23.6 6.4 24.4 7.7 23.6 9.3 L22.4 8.6 L21.7 9.8 C20.4 8.8 20.8 6.4 22.2 6.2 Z"
        fill="#F7C2D0"
        stroke="#C76D85"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M24.2 15.8 C25.7 16.4 26 18 24.8 19.2 L23.9 18.2 L22.9 19 C22 17.6 22.8 15.5 24.2 15.8 Z"
        fill="#FADCE4"
        stroke="#C76D85"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M19.4 22.2 C20.7 22.6 21.1 24 20.1 25 L19.3 24.2 L18.4 24.9 C17.6 23.8 18.2 22 19.4 22.2 Z"
        fill="#FFE8EF"
        stroke="#C76D85"
        strokeWidth="1.0"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TidySpaceIllustration() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className="mb-4"
    >
      <circle cx="28" cy="28" r="26" fill="#FFF2F5" />
      <rect
        x="15"
        y="30"
        width="26"
        height="12"
        rx="4"
        fill="#FADCE4"
        stroke="#B86B7D"
        strokeWidth="1.8"
      />
      <path d="M23 36H33" stroke="#B86B7D" strokeWidth="1.8" strokeLinecap="round" />
      <rect
        x="17"
        y="17"
        width="10"
        height="13"
        rx="3"
        fill="#FFFDFD"
        stroke="#B86B7D"
        strokeWidth="1.8"
      />
      <rect
        x="29"
        y="20"
        width="10"
        height="10"
        rx="3"
        fill="#FDE8EE"
        stroke="#B86B7D"
        strokeWidth="1.8"
      />
      <circle cx="22" cy="22" r="1.4" fill="#B86B7D" />
    </svg>
  );
}

function WarmListeningIllustration() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className="mb-4"
    >
      <circle cx="28" cy="28" r="26" fill="#FFF2F5" />
      <path
        d="M15 24C15 19.5817 18.8056 16 23.5 16H31.5C36.1944 16 40 19.5817 40 24C40 28.4183 36.1944 32 31.5 32H24L18.5 36.5V31.2C16.3612 29.7493 15 27.0641 15 24Z"
        fill="#FFFDFD"
        stroke="#B86B7D"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 27.6C27.5 27.6 22.8 24.7 22.8 21.8C22.8 20.3 24 19.2 25.4 19.2C26.4 19.2 27.1 19.8 27.5 20.4C27.9 19.8 28.6 19.2 29.6 19.2C31 19.2 32.2 20.3 32.2 21.8C32.2 24.7 27.5 27.6 27.5 27.6Z"
        fill="#F5AFC1"
        stroke="#B86B7D"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M33 34.5C36.8 34.5 40 32.1 40.8 29C42.2 30.1 43 31.8 43 33.6C43 35.1 42.3 36.5 41.2 37.5V41L37.4 38.6C36 38.9 34.5 38.8 33 38.4"
        fill="#FADCE4"
        stroke="#B86B7D"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  const [bgFailed, setBgFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [petals, setPetals] = useState<Petal[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const handleDownloadProject = useCallback(async () => {
    if (isDownloading) {
      return;
    }

    setIsDownloading(true);
    setDownloadNotice(null);

    try {
      const response = await fetch('/api/download-project');
      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = '따솜따솜_소개페이지_전체파일.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      setDownloadNotice('웹서버에 이미 올라간 정적 파일이거나 압축 파일을 준비할 수 없어요.');
    } finally {
      setIsDownloading(false);
    }
  }, [isDownloading]);

  const triggerPetalShower = useCallback(() => {
    const batchIds: number[] = [];
    const newPetals: Petal[] = Array.from({ length: 18 }, (_, index) => {
      const id = nextIdRef.current++;
      batchIds.push(id);
      return {
        id,
        startX: 8 + Math.random() * 84,
        driftX: (Math.random() - 0.5) * 180,
        startY: -8 - Math.random() * 14,
        endY: 108 + Math.random() * 12,
        rotateStart: Math.random() * 180 - 90,
        rotateEnd: Math.random() * 360 + 180,
        scale: 0.75 + Math.random() * 0.65,
        duration: 2.3 + Math.random() * 1.4,
        delay: index * 0.045,
        color: PETAL_COLORS[index % PETAL_COLORS.length],
      };
    });

    setPetals((prev) => [...prev.slice(-36), ...newPetals]);

    const cleanupTimer = window.setTimeout(() => {
      setPetals((prev) => prev.filter((p) => !batchIds.includes(p.id)));
    }, 4200);
    timersRef.current.push(cleanupTimer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full flex items-center justify-center px-5 py-12 sm:px-8 sm:py-16 overflow-x-hidden bg-gradient-to-br from-[#FFF6F8] via-[#FCECEF] to-[#FADCE4]">
        {/* 벚꽃 수채화 배경 이미지 */}
        <div className="fixed inset-0 pointer-events-none select-none overflow-hidden">
          {!bgFailed && (
            <img
              src={BACKGROUND_IMAGE_PATH}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          )}
          {/* 중앙 글자 가독성을 부드럽게 지켜주는 벚꽃빛 수채화 베일 */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,250,251,0.82)_0%,rgba(255,246,248,0.50)_55%,rgba(255,241,245,0.20)_100%)]"
          />
        </div>

        {/* 계속해서 살랑살랑 흩날리는 벚꽃잎 레이어 */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-20 pointer-events-none overflow-hidden"
        >
          {AMBIENT_PETALS.map((petal) => {
            const petalStyle: CSSProperties & {
              '--petal-sway': string;
              '--petal-drift': string;
            } = {
              left: `${petal.leftPercent}%`,
              animationDuration: `${petal.durationSec}s`,
              animationDelay: `${petal.delaySec}s`,
              '--petal-sway': `${petal.swayPx}px`,
              '--petal-drift': `${petal.driftPx}px`,
            };

            return (
              <div
                key={petal.id}
                style={petalStyle}
                className="sakura-petal-loop absolute top-0"
              >
                <SakuraPetalSvg size={petal.sizePx} color={petal.color} />
              </div>
            );
          })}
        </div>

        {/* 클릭 시 추가로 흩날리는 벚꽃잎 레이어 */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
        >
          <AnimatePresence>
            {petals.map((petal) => (
              <motion.div
                key={petal.id}
                initial={{
                  opacity: 0,
                  x: `${petal.startX}vw`,
                  y: `${petal.startY}vh`,
                  rotate: petal.rotateStart,
                  scale: petal.scale,
                }}
                animate={{
                  opacity: [0, 0.95, 0.95, 0],
                  x: `calc(${petal.startX}vw + ${petal.driftX}px)`,
                  y: `${petal.endY}vh`,
                  rotate: petal.rotateEnd,
                  scale: petal.scale,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: petal.duration,
                  delay: petal.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute top-0 left-0 will-change-transform"
              >
                <SakuraPetalSvg size={24} color={petal.color} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* 한 장짜리 내 소개 메인 영역 */}
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-3xl mx-auto flex flex-col items-center text-center gap-9 sm:gap-11"
        >
          {/* 1. 맨 위: 색연필 벚꽃 따솜따솜 로고 동그라미 + 이름 + 한마디 */}
          <header className="flex flex-col items-center gap-5 sm:gap-6">
            <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-full overflow-hidden bg-[#FDF5F7] border-2 border-[#EBB5C4] shadow-[0_10px_26px_-12px_rgba(156,78,98,0.22)] ring-4 ring-[#FFF3F6]/90 flex items-center justify-center">
              {!logoFailed ? (
                <img
                  src={LOGO_IMAGE_PATH}
                  alt="색연필로 그린 벚꽃 따솜따솜 로고"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-full h-full object-cover scale-[1.28]"
                />
              ) : (
                <span className="font-display text-2xl text-[#6D4C41]">따솜따솜</span>
              )}
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <h1 className="font-display text-4xl sm:text-5xl text-[#3E2723] tracking-tight text-balance">
                따솜따솜
              </h1>
              <p className="text-xs sm:text-sm text-[#8A4B5D] tracking-wide">
                나의 한마디
              </p>
              <p className="text-xl sm:text-2xl text-[#5D4037] leading-relaxed text-balance">
                “감사하고 따뜻한 사람이 되자.”
              </p>
            </div>
          </header>

          {/* 2. 가운데: 잘 할수 있는 것 카드 2개 */}
          <section aria-labelledby="good-at-heading" className="w-full flex flex-col items-center gap-5 sm:gap-6">
            <h2
              id="good-at-heading"
              className="font-display text-2xl sm:text-3xl text-[#3E2723]"
            >
              잘 할수 있는 것
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 w-full items-stretch">
              <article className="h-full rounded-3xl bg-[#FFFCFD]/92 border border-[#F2C6D2]/65 px-7 py-8 sm:px-8 sm:py-9 shadow-[0_12px_32px_-12px_rgba(148,74,94,0.16),0_4px_12px_-4px_rgba(148,74,94,0.06)] flex flex-col items-center justify-center text-center transition-transform duration-200 hover:-translate-y-0.5">
                <TidySpaceIllustration />
                <span className="text-xs sm:text-sm text-[#8A4B5D] mb-2">
                  첫 번째
                </span>
                <p className="text-lg sm:text-xl text-[#3E2723] leading-relaxed text-balance">
                  공간과 물건을 정리정돈
                </p>
              </article>

              <article className="h-full rounded-3xl bg-[#FFFCFD]/92 border border-[#F2C6D2]/65 px-7 py-8 sm:px-8 sm:py-9 shadow-[0_12px_32px_-12px_rgba(148,74,94,0.16),0_4px_12px_-4px_rgba(148,74,94,0.06)] flex flex-col items-center justify-center text-center transition-transform duration-200 hover:-translate-y-0.5">
                <WarmListeningIllustration />
                <span className="text-xs sm:text-sm text-[#8A4B5D] mb-2">
                  두 번째
                </span>
                <p className="text-lg sm:text-xl text-[#3E2723] leading-relaxed text-balance">
                  아이들과 주변사람들 이야기에 귀기울여 소통하기
                </p>
              </article>
            </div>
          </section>

          {/* 3. 아래: 하고 싶은 일 */}
          <section aria-labelledby="want-to-do-heading" className="flex flex-col items-center gap-3.5 pb-2">
            <h2
              id="want-to-do-heading"
              className="font-display text-2xl sm:text-3xl text-[#3E2723]"
            >
              하고 싶은 일
            </h2>

            <button
              type="button"
              onClick={triggerPetalShower}
              aria-label="그때그때 다르지요! 누르면 벚꽃 잎이 더 많이 날립니다"
              className="group inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-[#FFFCFD]/92 border border-[#F2C6D2]/70 shadow-[0_10px_28px_-12px_rgba(148,74,94,0.18),0_4px_10px_-4px_rgba(148,74,94,0.06)] text-xl sm:text-2xl text-[#5D4037] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#FFF7FA] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D27C95] cursor-pointer whitespace-nowrap"
            >
              <FlutteringPetalsIcon />
              <span>그때그때 다르지요!</span>
            </button>
          </section>

          {/* 4. 전체 파일 압축 다운로드 */}
          <footer className="flex flex-col items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownloadProject}
              disabled={isDownloading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFCFD]/85 border border-[#F2C6D2]/70 text-sm text-[#7A3F51] shadow-[0_6px_18px_-8px_rgba(148,74,94,0.16)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#FFF7FA] active:scale-95 disabled:opacity-60 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D27C95] cursor-pointer whitespace-nowrap"
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isDownloading ? '압축 파일 준비 중...' : '전체 파일 압축 다운로드'}</span>
            </button>
            {downloadNotice && (
              <p className="text-xs text-[#8A4B5D]" role="status">
                {downloadNotice}
              </p>
            )}
          </footer>
        </motion.main>
      </div>
    </MotionConfig>
  );
}
