import { Audio } from "@remotion/media";
import { staticFile } from "remotion";
import {
  APP_IN,
  APP_ROW_DELAYS,
  APP_ZOOM,
  APPROACH,
  APPROACH_END,
  CELEBRATE_HOP_LENGTH,
  CURIOUS_HOP,
  CURIOUS_HOP_LENGTH,
  DROP_START,
  HOME_IN,
  HOP_1,
  HOP_2,
  ICON_COUNT,
  ICON_STAGGER,
  LAND,
  STARTLE_HOP_LENGTH,
  PROGRESS,
  SUCCESS,
  TAPS,
  WALK_IN_END,
} from "./timeline";

// Clawd's poses change every 2.5 frames. A sound must land on the first
// video frame that shows the pose it belongs to.
const onPose = (t: number) => Math.ceil(Math.ceil(t / 2.5) * 2.5);

// Feet touch down on every other pose while walking.
const steps = (start: number, end: number) => {
  const frames: number[] = [];
  for (let f = Math.ceil(start / 5) * 5; f < end; f += 5) frames.push(f);
  return frames;
};

type Cue = { sound: string; at: number; volume: number };

const CUES: Cue[] = [
  // A dark ambient pad under the whole loop. It fades out with the picture.
  { sound: "music", at: 0, volume: 0.35 },

  // Scurries in, then tiptoes up to the phone.
  ...steps(0, WALK_IN_END).map((at, i) => ({ sound: i % 2 ? "step-b" : "step-a", at, volume: 0.6 })),
  ...steps(APPROACH, APPROACH_END).map((at, i) => ({ sound: i % 2 ? "step-b" : "step-a", at, volume: 0.35 })),

  // The phone drops and lands.
  { sound: "fall", at: DROP_START, volume: 0.8 },
  { sound: "thud", at: LAND, volume: 0.75 },
  // Clawd lands from its startled hop.
  { sound: "land", at: onPose(LAND + STARTLE_HOP_LENGTH), volume: 0.5 },

  // Taps: the click lands when the arm reaches the glass.
  ...TAPS.map((tap) => ({ sound: "tap", at: onPose(tap - 2.5), volume: 0.9 })),

  // The screen wakes and the icons appear.
  { sound: "wake", at: TAPS[0], volume: 0.8 },
  ...Array.from({ length: ICON_COUNT }, (_, i) => ({
    sound: `pop-${String(i).padStart(2, "0")}`,
    at: Math.ceil(HOME_IN + i * ICON_STAGGER + 2),
    volume: 0.6,
  })),
  { sound: "land", at: onPose(CURIOUS_HOP + CURIOUS_HOP_LENGTH), volume: 0.4 },

  // The app opens and its content slides in.
  { sound: "whoosh", at: APP_ZOOM, volume: 0.7 },
  ...APP_ROW_DELAYS.map((delay) => ({ sound: "row", at: APP_IN + delay, volume: 0.6 })),

  // Button: the riser builds, then one clean confirmation.
  { sound: "progress", at: PROGRESS, volume: 0.7 },
  { sound: "success", at: SUCCESS, volume: 0.9 },
  { sound: "confetti", at: SUCCESS + 2, volume: 0.7 },

  // Celebration hops: only the landings make a sound.
  ...[HOP_1, HOP_2].map((hop) => ({ sound: "land", at: onPose(hop + CELEBRATE_HOP_LENGTH), volume: 0.5 })),
];

export const Sounds: React.FC = () => (
  <>
    {CUES.map(({ sound, at, volume }) => (
      <Audio
        key={`${sound}-${at}`}
        from={at}
        src={staticFile(`sfx/${sound}.wav`)}
        volume={volume}
      />
    ))}
  </>
);
