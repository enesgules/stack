// ClawdPhone, in frames at 30 fps. Shared by the picture and the sound.

export const WALK_IN_END = 28;
export const DROP_SHADOW = 52;
export const DROP_START = 60;
export const LAND = 72;
export const APPROACH = 98;
export const TAP_WAKE = 136;
export const HOME_IN = 142;
export const CURIOUS_HOP = 164;
export const TAP_ICON = 180;
export const APP_ZOOM = TAP_ICON + 3;
export const APP_IN = APP_ZOOM + 10;
export const TAP_BUTTON = 216;
export const PROGRESS = TAP_BUTTON + 4;
export const SUCCESS = 244;
export const HOP_1 = 252;
export const HOP_2 = 270;
export const FADE_OUT = 312;
export const DURATION = 330;

export const TAPS = [TAP_WAKE, TAP_ICON, TAP_BUTTON];

export const STARTLE_HOP_LENGTH = 12;
export const CURIOUS_HOP_LENGTH = 8;
export const CELEBRATE_HOP_LENGTH = 15;

// Home screen icons appear one after another.
export const ICON_COUNT = 12;
export const ICON_STAGGER = 1.5;
// App content after it opens: the three cards, then the button.
export const APP_ROW_DELAYS = [5, 7, 9, 11];

// Clawd's positions on the grid; walking speed sets how long each walk takes.
export const CLAWD_START_X = 66;
export const CLAWD_SPOT_X = 44;
export const CLAWD_STARTLED_X = 45;
export const CLAWD_REST_X = 37;
// Clawd tiptoes one grid pixel per pose (2.5 frames).
export const APPROACH_END = APPROACH + (CLAWD_STARTLED_X - CLAWD_REST_X) * 2.5;

// ClawdDrop, in frames at 60 fps. Each release point is the center of the feet.
export type Drop = {
  kind: "toss" | "parachute" | "jets";
  start: number;
  release: number;
  land: number;
  x: number;
  y: number;
};

export const DROPS: Drop[] = [
  { kind: "toss", start: 0, release: 80, land: 105, x: 70, y: 60 },
  { kind: "parachute", start: 160, release: 255, land: 325, x: 103, y: 45 },
  { kind: "jets", start: 390, release: 475, land: 580, x: 158, y: 105 },
];
export const DROP_DURATION = DROPS[DROPS.length - 1].land + 60;
