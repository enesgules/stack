import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import {
  APP_IN,
  APP_ROW_DELAYS,
  CELEBRATE_HOP_LENGTH,
  CURIOUS_HOP_LENGTH,
  ICON_STAGGER,
  STARTLE_HOP_LENGTH,
  APP_ZOOM,
  APPROACH,
  APPROACH_END,
  CLAWD_REST_X,
  CLAWD_SPOT_X,
  CLAWD_START_X,
  CLAWD_STARTLED_X,
  CURIOUS_HOP,
  DROP_SHADOW,
  DROP_START,
  DURATION,
  FADE_OUT,
  HOME_IN,
  HOP_1,
  HOP_2,
  LAND,
  PROGRESS,
  SUCCESS,
  TAP_BUTTON,
  TAP_ICON,
  TAP_WAKE,
  TAPS,
  WALK_IN_END,
} from "./timeline";
import { LimrunLogo } from "./LimrunLogo";
import { Sounds } from "./Sounds";

// Everything is drawn on a pixel grid. The camera shows a 54 x 54 window of it,
// so one grid pixel is 20 video pixels.
const VIEW = { x: 10, y: 9, size: 54 };
const GROUND = 50;

// Clawd colors, sampled from the Claude app.
const BG = "#191919";
const SHADOW = "#111111";
const FRONT = "#D97757";
const SIDE = "#B9603F";
const RIM = "#F0A283";
// The far arm is on the side facing away from the light.
const FAR = "#9A4E34";
const EYE = "#000000";

// Phone colors.
const FRAME = "#2C2C2C";
const FRAME_HI = "#454545";
const FRAME_LO = "#1D1D1D";
const GLASS = "#0B0B0B";
const GLARE = "#1B1B1B";

// Screen colors.
const INK = "#1A1A1A";
const PAPER = "#F4F1EA";
const LIMRUN = "#FF5D22";
const GREEN = "#4CAF72";
const GREEN_HI = "#72C792";
const GREEN_LO = "#3A8F5A";
const YELLOW = "#FFC24A";
const BLUE = "#7396F6";
const PINK = "#E85D75";
const WHITE = "#EDEBE4";

// Where things sit on the grid.
const PHONE_X = 18;
const PHONE_Y = 23;
const PHONE_W = 15;
const PHONE_H = 27;
const SCREEN_W = 13;
const SCREEN_H = 25;
// The tip of Clawd's arm when it taps: the right icon column, fourth row.
const TAP_POINT = { x: 29, y: 42 };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

const between = (t: number, start: number, end: number) => t >= start && t < end;

// Clawd poses change on a 12fps clock, like hand-made pixel animation.
const pixelClock = (frame: number) => Math.floor(frame / 2.5) * 2.5;
const ticksSince = (t: number, start: number) => Math.floor((t - start) / 2.5);

type PxProps = { x: number; y: number; w?: number; h?: number; c: string; o?: number };

const Px: React.FC<PxProps> = ({ x, y, w = 1, h = 1, c, o }) => (
  <rect x={x} y={y} width={w} height={h} fill={c} opacity={o} />
);

const Sprite: React.FC<{
  x: number;
  y: number;
  rows: string[];
  colors: Record<string, string>;
  o?: number;
}> = ({ x, y, rows, colors, o }) => (
  <g opacity={o}>
    {rows.flatMap((row, j) =>
      [...row].map((ch, i) =>
        colors[ch] ? <Px key={`${i}-${j}`} x={x + i} y={y + j} c={colors[ch]} /> : null,
      ),
    )}
  </g>
);

/* ------------------------------------------------------------------ Clawd */

type Body = "normal" | "squash" | "stretch" | "air";
type Legs = "stand" | "stepA" | "stepB";
type Arm = "rest" | "pull" | "tap" | "up";
type Eyes = "open" | "up" | "blink" | "happy";

type Pose = {
  x: number;
  lift: number;
  body: Body;
  legs: Legs;
  arm: Arm;
  eyes: Eyes;
  lit: boolean;
};

// A hop: squash before, stretch on take-off, airborne, squash on landing.
const hop = (t: number, start: number, length: number, height: number) => {
  if (between(t, start - 2.5, start)) return { lift: 0, body: "squash" as Body };
  if (between(t, start, start + 2.5)) return { lift: 0, body: "stretch" as Body };
  if (between(t, start + 2.5, start + length)) {
    const p = (t - start) / length;
    return { lift: Math.round(Math.sin(p * Math.PI) * height), body: "air" as Body };
  }
  if (between(t, start + length, start + length + 5)) return { lift: 0, body: "squash" as Body };
  return null;
};

const clawdX = (t: number) => {
  if (t < WALK_IN_END) return Math.max(CLAWD_SPOT_X, CLAWD_START_X - 2 * ticksSince(t, 0));
  if (t < LAND) return CLAWD_SPOT_X;
  if (t < LAND + STARTLE_HOP_LENGTH) {
    return CLAWD_SPOT_X + Math.round(((t - LAND) / STARTLE_HOP_LENGTH) * (CLAWD_STARTLED_X - CLAWD_SPOT_X));
  }
  if (t < APPROACH) return CLAWD_STARTLED_X;
  return Math.max(CLAWD_REST_X, CLAWD_STARTLED_X - ticksSince(t, APPROACH));
};

const poseAt = (t: number): Pose => {
  const walking = t < WALK_IN_END || between(t, APPROACH, APPROACH_END);
  const hopNow =
    hop(t, LAND, STARTLE_HOP_LENGTH, 2) ??
    hop(t, CURIOUS_HOP, CURIOUS_HOP_LENGTH, 1) ??
    hop(t, HOP_1, CELEBRATE_HOP_LENGTH, 4) ??
    hop(t, HOP_2, CELEBRATE_HOP_LENGTH, 4);

  // Walk cycle: step, pass (body up), other step, pass.
  const walkPhase = ticksSince(t, 0) % 4;
  let body: Body = "normal";
  let legs: Legs = "stand";
  if (walking) {
    legs = walkPhase === 0 ? "stepA" : walkPhase === 2 ? "stepB" : "stand";
    body = walkPhase % 2 === 1 ? "stretch" : "normal";
  }
  // Skids to a stop after scurrying in.
  if (between(t, WALK_IN_END, WALK_IN_END + 5)) body = "squash";
  if (hopNow) body = hopNow.body;

  let arm: Arm = "rest";
  for (const tap of TAPS) {
    if (between(t, tap - 5, tap - 2.5)) arm = "pull";
    if (between(t, tap - 2.5, tap + 7.5)) arm = "tap";
  }
  if (hopNow?.body === "air" && (t < LAND + STARTLE_HOP_LENGTH || t >= HOP_1)) arm = "up";

  let eyes: Eyes = "open";
  if (between(t, DROP_SHADOW, LAND)) eyes = "up";
  if (between(t, 47, 50) || between(t, 124, 127) || between(t, 296, 299)) eyes = "blink";
  if (between(t, CURIOUS_HOP - 2.5, CURIOUS_HOP + 12) || between(t, SUCCESS + 2.5, 292)) {
    eyes = "happy";
  }

  return {
    x: clawdX(t),
    lift: hopNow?.lift ?? 0,
    body,
    legs,
    arm,
    eyes,
    lit: t >= TAP_WAKE + 2,
  };
};

const LEG_XS = [1, 5, 9, 13];

const Clawd: React.FC<{ pose: Pose }> = ({ pose }) => {
  const top = pose.body === "squash" ? 1 : pose.body === "stretch" ? -1 : 0;
  const legTop = top + 11;
  const face = pose.lit ? RIM : FRONT;

  return (
    <g transform={`translate(${pose.x} ${GROUND - 14 - pose.lift})`}>
      {LEG_XS.map((x, i) => {
        const fill = i < 2 ? FRONT : SIDE;
        if (pose.body === "air") return <Px key={x} x={x} y={legTop} w={2} h={3} c={fill} />;
        const lifted =
          (pose.legs === "stepA" && i % 2 === 0) || (pose.legs === "stepB" && i % 2 === 1);
        return lifted ? (
          <g key={x}>
            <Px x={x} y={legTop} w={2} h={12 - legTop} c={fill} />
            <Px x={x - 1} y={12} w={2} c={fill} />
          </g>
        ) : (
          <Px key={x} x={x} y={legTop} w={2} h={14 - legTop} c={fill} />
        );
      })}

      {/* Far arm: behind the body, out of the shaded side. Raised together with the near arm,
          thinner and a pixel shorter than the near arm because it is farther away. */}
      {pose.arm === "up" ? (
        <>
          <Px x={16} y={top + 2} h={3} c={FAR} />
          <Px x={17} y={top - 1} h={4} c={FAR} />
        </>
      ) : (
        <Px x={16} y={top + 6} w={3} h={3} c={FAR} />
      )}
      <Px x={0} y={top} w={12} h={11} c={FRONT} />
      <Px x={12} y={top} w={4} h={11} c={SIDE} />
      {/* Light from the phone screen on the side that faces it. */}
      {pose.lit && <Px x={0} y={top} w={1} h={11} c={RIM} />}

      {pose.eyes === "open" && (
        <>
          <Px x={0} y={top + 3} w={2} h={2} c={EYE} />
          <Px x={8} y={top + 3} w={2} h={2} c={EYE} />
        </>
      )}
      {pose.eyes === "up" && (
        <>
          <Px x={0} y={top + 2} w={2} h={2} c={EYE} />
          <Px x={8} y={top + 2} w={2} h={2} c={EYE} />
        </>
      )}
      {pose.eyes === "blink" && (
        <>
          <Px x={0} y={top + 4} w={2} c={EYE} />
          <Px x={8} y={top + 4} w={2} c={EYE} />
        </>
      )}
      {pose.eyes === "happy" &&
        [0, 8].map((x) => (
          <g key={x}>
            <Px x={x} y={top + 4} c={EYE} />
            <Px x={x + 1} y={top + 3} c={EYE} />
            <Px x={x + 2} y={top + 4} c={EYE} />
          </g>
        ))}

      {pose.arm === "rest" && (
        <>
          <Px x={-4} y={top + 5} w={4} h={2} c={SIDE} />
          <Px x={-4} y={top + 7} w={4} h={3} c={FRONT} />
          <Px x={-4} y={top + 7} h={3} c={face} />
        </>
      )}
      {pose.arm === "pull" && (
        <>
          <Px x={-3} y={top + 5} w={3} h={2} c={SIDE} />
          <Px x={-3} y={top + 7} w={3} h={3} c={FRONT} />
          <Px x={-3} y={top + 7} h={3} c={face} />
        </>
      )}
      {pose.arm === "tap" && (
        <>
          <Px x={-8} y={top + 5} w={8} c={SIDE} />
          <Px x={-8} y={top + 6} w={8} h={2} c={FRONT} />
          <Px x={-8} y={top + 6} h={2} c={face} />
        </>
      )}
      {pose.arm === "up" && (
        <>
          <Px x={-1} y={top + 2} h={3} c={FRONT} />
          <Px x={-3} y={top - 2} w={2} h={5} c={FRONT} />
          <Px x={-3} y={top - 2} w={2} c={SIDE} />
          <Px x={-3} y={top - 1} h={4} c={face} />
        </>
      )}
    </g>
  );
};

/* ------------------------------------------------------------------ Phone screen */

const WALLPAPER = ["#1B2245", "#232A5C", "#2E2F72", "#3A2F78"];

const Wallpaper: React.FC = () => (
  <g>
    {WALLPAPER.map((c, i) => (
      <Px key={c} x={0} y={i * 6} w={SCREEN_W} h={i === 3 ? 7 : 6} c={c} />
    ))}
    {/* Dithered seams between the bands. */}
    {[0, 1, 2].flatMap((i) =>
      Array.from({ length: 7 }, (_, k) => (
        <Px key={`${i}-${k}`} x={k * 2 + (i % 2)} y={i * 6 + 5} c={WALLPAPER[i + 1]} />
      )),
    )}
  </g>
);

// Home screen icons: 3 columns x 4 rows. The last one is the app Clawd opens.
const ICONS = [
  { c: BLUE, hi: "#9AB4FA", dot: WHITE },
  { c: GREEN, hi: GREEN_HI, dot: null },
  { c: YELLOW, hi: "#FFD787", dot: null },
  { c: PINK, hi: "#F08B9D", dot: WHITE },
  { c: "#5BC0BE", hi: "#8AD5D3", dot: null },
  { c: "#C46FD1", hi: "#D79BE0", dot: WHITE },
  { c: "#E8E6DC", hi: "#FFFFFF", dot: BLUE },
  { c: FRONT, hi: RIM, dot: null },
  { c: "#2FA4FF", hi: "#73C2FF", dot: WHITE },
  { c: YELLOW, hi: "#FFD787", dot: INK },
  { c: "#5BC0BE", hi: "#8AD5D3", dot: WHITE },
  { c: LIMRUN, hi: "#FF8A5E", dot: WHITE },
];

const Icon: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const x = 1 + col * 4;
  const y = 5 + row * 4;
  const age = frame - (HOME_IN + i * ICON_STAGGER);
  if (age < 0) return null;
  const icon = ICONS[i];
  // Pops in as a dot, then lands one pixel high and settles.
  if (age < 2) return <Px x={x + 1} y={y + 1} c={icon.hi} />;
  const dy = age < 4 ? -1 : 0;
  const pressed = i === 11 && between(frame, TAP_ICON, APP_ZOOM + 2);
  const base = pressed ? "#C9461A" : icon.c;
  return (
    <g>
      <Px x={x} y={y + dy} w={3} h={3} c={base} />
      {!pressed && <Px x={x} y={y + dy} w={3} c={icon.hi} />}
      {icon.dot && <Px x={x + 1} y={y + dy + 1} c={icon.dot} />}
    </g>
  );
};

const StatusBar: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Px x={1} y={1} w={3} c={c} />
    <Px x={10} y={1} w={2} c={c} />
  </g>
);

const HomeScreen: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <Wallpaper />
    <StatusBar c={WHITE} />
    {ICONS.map((_, i) => (
      <Icon key={i} i={i} frame={frame} />
    ))}
    <Px x={4} y={23} w={5} c={WHITE} o={0.7} />
  </g>
);

// Success badge, 11 x 11: lit from the top left, shaded bottom right.
const SUCCESS_BADGE = [
  "...HHHHH...",
  ".HHGGGGGGG.",
  ".HGGGGGGGG.",
  "HGGGGGGGGGG",
  "HGGGGGGGGGG",
  "GGGGGGGGGGD",
  "GGGGGGGGGGD",
  "GGGGGGGGGGD",
  ".GGGGGGGGD.",
  ".GGGGGGGDD.",
  "...DDDDD...",
];
// The check, two pixels thick so its pixels touch edge to edge, in drawing order:
// down the short stroke, then up the long one.
const CHECK_PATH = [
  [2, 5], [3, 5], [3, 6], [4, 6], [4, 7], [5, 6], [5, 5], [6, 5], [6, 4], [7, 4], [7, 3], [8, 3],
];
const BADGE_RING = [
  "..GGGGG..",
  ".GGGGGGG.",
  "GGGGGGGGG",
  "GGGGGGGGG",
  "GGGGGGGGG",
  "GGGGGGGGG",
  "GGGGGGGGG",
  ".GGGGGGG.",
  "..GGGGG..",
];


const AppScreen: React.FC<{ frame: number }> = ({ frame }) => {
  // The app grows out of its icon, snapped to whole pixels.
  const p = interpolate(frame, [APP_ZOOM, APP_IN], [0, 1], { ...clamp, easing: EASE_OUT });
  const x0 = Math.round(9 * (1 - p));
  const y0 = Math.round(17 * (1 - p));
  const x1 = Math.round(12 + (SCREEN_W - 12) * p);
  const y1 = Math.round(20 + (SCREEN_H - 20) * p);
  const zooming = frame < APP_IN;

  const show = (delay: number) => frame >= APP_IN + delay;
  const rise = (delay: number) => (frame < APP_IN + delay + 2 ? 1 : 0);

  const pressed = between(frame, TAP_BUTTON, PROGRESS);
  const loading = between(frame, PROGRESS, SUCCESS);
  const done = frame >= SUCCESS;
  const filled = Math.round(interpolate(frame, [PROGRESS, SUCCESS - 2], [0, 11], clamp));
  const badgeAge = frame - SUCCESS;

  return (
    <g>
      <Px x={x0} y={y0} w={x1 - x0} h={y1 - y0} c={frame < APP_ZOOM + 3 ? LIMRUN : PAPER} />
      {!zooming && (
        <g>
          {show(0) && <StatusBar c={INK} />}
          {show(2) && <Px x={1} y={4 + rise(2)} w={7} c={INK} />}
          {show(3) && <Px x={1} y={6 + rise(3)} w={4} c="#A19D92" />}
          {[0, 1, 2].map((i) => {
            const delay = APP_ROW_DELAYS[i];
            if (!show(delay)) return null;
            const y = 8 + i * 3 + rise(delay);
            return (
              <g key={i}>
                <Px x={1} y={y} w={2} h={2} c={[BLUE, YELLOW, PINK][i]} />
                <Px x={4} y={y} w={[7, 5, 6][i]} c="#BDB8AB" />
                <Px x={4} y={y + 1} w={[4, 3, 4][i]} c="#DAD5CA" />
              </g>
            );
          })}
          {show(APP_ROW_DELAYS[3]) && (
            <g transform={`translate(0 ${rise(APP_ROW_DELAYS[3]) + (pressed ? 1 : 0)})`}>
              {done ? (
                <>
                  <Px x={1} y={17} w={11} h={3} c={GREEN} />
                  <Px x={1} y={17} w={11} c={GREEN_HI} />
                  <Px x={4} y={18} w={5} c={WHITE} />
                </>
              ) : loading ? (
                <>
                  <Px x={1} y={17} w={11} h={3} c="#5A3A2E" />
                  <Px x={1} y={17} w={filled} h={3} c={LIMRUN} />
                </>
              ) : (
                <>
                  <Px x={1} y={17} w={11} h={pressed ? 2 : 3} c={pressed ? "#C9461A" : LIMRUN} />
                  {!pressed && <Px x={1} y={17} w={11} c="#FF8A5E" />}
                  {!pressed && <Px x={4} y={18} w={5} c="#FFE3D6" />}
                </>
              )}
            </g>
          )}
          {done && (
            <g>
              <Px x={1} y={5} w={11} h={11} c={PAPER} />
              {/* Pops in as a dot, grows to a disc, then the check draws itself. */}
              {badgeAge < 2 && <Px x={4} y={8} w={5} h={5} c={GREEN} />}
              {between(badgeAge, 2, 4) && (
                <Sprite x={2} y={6} rows={BADGE_RING} colors={{ G: GREEN }} />
              )}
              {badgeAge >= 4 && (
                <g>
                  <Sprite
                    x={1}
                    y={5}
                    rows={SUCCESS_BADGE}
                    colors={{ G: GREEN, H: GREEN_HI, D: GREEN_LO }}
                  />
                  {CHECK_PATH.slice(0, Math.max(0, Math.floor((badgeAge - 4) * 2))).map(([x, y]) => (
                    <Px key={`${x}-${y}`} x={1 + x} y={5 + y} c={WHITE} />
                  ))}
                </g>
              )}
              <Px
                x={0}
                y={0}
                w={SCREEN_W}
                h={SCREEN_H}
                c={GREEN}
                o={interpolate(badgeAge, [0, 10], [0.35, 0], clamp)}
              />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

const Screen: React.FC<{ frame: number; height: number }> = ({ frame, height }) => {
  if (frame < TAP_WAKE) {
    return (
      <g>
        <Px x={0} y={0} w={SCREEN_W} h={height} c={GLASS} />
        {[0, 1, 2, 3].map((i) => (
          <Px key={i} x={8 + i} y={4 - i} c={GLARE} />
        ))}
        {[0, 1].map((i) => (
          <Px key={i} x={10 + i} y={5 - i} c={GLARE} />
        ))}
      </g>
    );
  }
  return (
    <g>
      <HomeScreen frame={frame} />
      {frame >= APP_ZOOM && <AppScreen frame={frame} />}
      <Px
        x={0}
        y={0}
        w={SCREEN_W}
        h={SCREEN_H}
        c="#FFFFFF"
        o={interpolate(frame, [TAP_WAKE, TAP_WAKE + 8], [1, 0], { ...clamp, easing: EASE_OUT })}
      />
    </g>
  );
};

/* ------------------------------------------------------------------ Phone */

const phoneY = (frame: number) =>
  Math.round(
    // Gravity: speeds up as it falls.
    interpolate(frame, [DROP_START, LAND], [-PHONE_H - 2, PHONE_Y], {
      ...clamp,
      easing: Easing.in(Easing.quad),
    }),
  );

const Phone: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < DROP_START) return null;
  // Squash on landing, then a one-frame rebound.
  const squash = between(frame, LAND, LAND + 3);
  const stretch = between(frame, LAND + 3, LAND + 5);
  const h = PHONE_H + (stretch ? 1 : squash ? -1 : 0);
  const w = PHONE_W + (squash ? 2 : 0);
  const x = PHONE_X - (squash ? 1 : 0);
  const y = phoneY(frame) + PHONE_H - h;
  const screenH = h - 2;
  const R = w - 1;
  const B = h - 1;

  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Side buttons. */}
      <Px x={-1} y={5} h={2} c={FRAME_HI} />
      <Px x={-1} y={8} h={3} c={FRAME_HI} />
      <Px x={-1} y={12} h={3} c={FRAME_HI} />
      <Px x={w} y={8} h={4} c={FRAME_LO} />

      {/* Body with two-pixel rounded corners, lit from the top left. */}
      <Px x={2} y={0} w={w - 4} c={FRAME_HI} />
      <Px x={1} y={1} w={w - 2} c={FRAME} />
      <Px x={0} y={2} w={w} h={h - 4} c={FRAME} />
      <Px x={1} y={B - 1} w={w - 2} c={FRAME} />
      <Px x={2} y={B} w={w - 4} c={FRAME_LO} />
      <Px x={1} y={1} c={FRAME_HI} />
      <Px x={0} y={2} h={h - 4} c={FRAME_HI} />
      <Px x={R} y={2} h={h - 4} c={FRAME_LO} />
      <Px x={R - 1} y={B - 1} c={FRAME_LO} />

      <g transform={`translate(1 1)`}>
        <Screen frame={frame} height={screenH} />
        {/* Rounded screen corners. */}
        <Px x={0} y={0} c={FRAME} />
        <Px x={w - 3} y={0} c={FRAME} />
        <Px x={0} y={screenH - 1} c={FRAME} />
        <Px x={w - 3} y={screenH - 1} c={FRAME} />
        {/* Dynamic Island. */}
        <Px x={5} y={1} w={3} c="#000000" />
      </g>
    </g>
  );
};

// Soft light from the screen onto the wall behind. The only non-pixel element.
const ScreenGlow: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < TAP_WAKE) return null;
  const color = frame >= SUCCESS ? GREEN : frame >= APP_IN ? PAPER : "#4A55C8";
  const opacity = interpolate(frame, [TAP_WAKE, TAP_WAKE + 6, TAP_WAKE + 20], [0, 0.5, 0.22], clamp);
  return (
    <ellipse
      cx={PHONE_X + PHONE_W / 2}
      cy={PHONE_Y + PHONE_H / 2}
      rx={13}
      ry={17}
      fill={color}
      opacity={opacity}
      filter="url(#glow)"
      shapeRendering="geometricPrecision"
    />
  );
};

/* ------------------------------------------------------------------ Effects */

const Shadows: React.FC<{ frame: number; pose: Pose }> = ({ frame, pose }) => {
  // The phone's shadow grows before it lands, so the drop is anticipated.
  const phoneShadow = Math.round(
    interpolate(frame, [DROP_SHADOW, LAND], [3, PHONE_W + 2], { ...clamp, easing: Easing.in(Easing.quad) }),
  );
  const clawdShadow = Math.max(6, 14 - pose.lift * 2);
  return (
    <g>
      {frame >= DROP_SHADOW && (
        <Px
          x={Math.round(PHONE_X + PHONE_W / 2 - phoneShadow / 2)}
          y={GROUND}
          w={phoneShadow}
          c={SHADOW}
          o={interpolate(frame, [DROP_SHADOW, LAND], [0.4, 1], clamp)}
        />
      )}
      <Px x={pose.x + 1 + (14 - clawdShadow) / 2} y={GROUND} w={clawdShadow} c={SHADOW} />
    </g>
  );
};

const Dust: React.FC<{ frame: number }> = ({ frame }) => {
  const age = frame - LAND;
  if (age < 0 || age >= 16) return null;
  const p = interpolate(age, [0, 16], [0, 1], { ...clamp, easing: EASE_OUT });
  const size = age < 6 ? 2 : 1;
  const puffs = [
    { from: PHONE_X - 1, dir: -1, reach: 6 },
    { from: PHONE_X - 1, dir: -1, reach: 3 },
    { from: PHONE_X + PHONE_W, dir: 1, reach: 6 },
    { from: PHONE_X + PHONE_W, dir: 1, reach: 3 },
  ];
  return (
    <g>
      {puffs.map((puff, i) => (
        <Px
          key={i}
          x={Math.round(puff.from + puff.dir * puff.reach * p) - (puff.dir < 0 ? size - 1 : 0)}
          y={GROUND - size - Math.round(p * (i % 2 === 0 ? 2 : 1))}
          w={size}
          h={size}
          c="#5C5A56"
          o={1 - p}
        />
      ))}
    </g>
  );
};

const Exclamation: React.FC<{ t: number; pose: Pose }> = ({ t, pose }) => {
  const age = t - (LAND + 2.5);
  if (age < 0 || age >= 22) return null;
  const pop = age < 2.5 ? 1 : 0;
  return (
    <Sprite
      x={pose.x + 7}
      y={GROUND - 14 - pose.lift - 7 + pop}
      rows={["X", "X", "X", ".", "X"]}
      colors={{ X: YELLOW }}
    />
  );
};

const TapSparks: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {TAPS.map((tap) => {
      const age = frame - tap;
      if (age < 0 || age >= 9) return null;
      const d = 1 + Math.floor(age / 3);
      const o = 1 - age / 9;
      const { x, y } = TAP_POINT;
      return (
        <g key={tap}>
          <Px x={x - 1 - d} y={y} c="#FFFFFF" o={o} />
          <Px x={x - d} y={y - 1 - d} c="#FFFFFF" o={o} />
          <Px x={x - d} y={y + 1 + d} c="#FFFFFF" o={o} />
        </g>
      );
    })}
  </g>
);

const CONFETTI_COLORS = [LIMRUN, FRONT, BLUE, YELLOW, GREEN, WHITE, PINK];

const Confetti: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {Array.from({ length: 34 }, (_, i) => {
      const age = frame - SUCCESS - 2 - (i % 6) * 0.6;
      if (age < 0 || age > 70) return null;
      const x0 = PHONE_X + 2 + random(`x${i}`) * (PHONE_W - 4);
      const vx = (random(`vx${i}`) - 0.5) * 0.9;
      const vy = -(0.7 + random(`vy${i}`) * 0.75);
      const x = Math.round(x0 + vx * age);
      const y = Math.round(PHONE_Y + vy * age + 0.5 * 0.045 * age * age);
      if (y >= GROUND) return null;
      // Ribbons flip between flat and edge-on as they tumble.
      const flat = Math.floor((age + i * 3) / 4) % 2 === 0;
      return (
        <Px
          key={i}
          x={x}
          y={y}
          w={flat ? 2 : 1}
          h={flat ? 1 : 2}
          c={CONFETTI_COLORS[i % CONFETTI_COLORS.length]}
        />
      );
    })}
  </g>
);

const Heart: React.FC<{ frame: number }> = ({ frame }) => {
  const age = frame - (SUCCESS + 10);
  if (age < 0 || age >= 44) return null;
  if (age >= 34 && Math.floor(age / 2) % 2 === 1) return null;
  return (
    <Sprite
      x={CLAWD_REST_X + 10}
      y={GROUND - 14 - 11 - Math.min(5, Math.floor(age / 6))}
      rows={[".R.R.", "RRRRR", "RRRRR", ".RRR.", "..R.."]}
      colors={{ R: PINK }}
    />
  );
};

/* ------------------------------------------------------------------ Scene */

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = pixelClock(frame);
  const pose = poseAt(t);
  // A one-pixel jolt when the phone lands.
  const shake = [1, -1, 1, 0][frame - LAND] ?? 0;

  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.size} ${VIEW.size}`}
      shapeRendering="crispEdges"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: interpolate(frame, [FADE_OUT, DURATION - 1], [1, 0], clamp),
      }}
    >
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={5} />
        </filter>
      </defs>
      <g transform={`translate(0 ${shake})`}>
        <ScreenGlow frame={frame} />
        <Shadows frame={frame} pose={pose} />
        <Dust frame={frame} />
        <Confetti frame={frame} />
        <Phone frame={frame} />
        <Clawd pose={pose} />
        <TapSparks frame={frame} />
        <Exclamation t={t} pose={pose} />
        <Heart frame={pixelClock(frame)} />
      </g>
    </svg>
  );
};

export const ClawdPhone: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Scene />
    {/* Stays put through the loop, so it is in every frame, including the thumbnail. */}
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 110 }}>
      <LimrunLogo pixel={6} color={WHITE} />
    </AbsoluteFill>
    <Sounds />
  </AbsoluteFill>
);
