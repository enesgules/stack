import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FrontClawd } from "./FrontClawd";
import { DROPS, type Drop } from "./timeline";

const home = { x: 114, y: 84 };
const park = { x: 161, y: 115 };
const grab = 30;
const lift = grab + 5;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = Easing.inOut(Easing.quad);
const tick = (frames: number) => Math.floor(frames / 5);
const hopTick = (drop: Drop) => (drop.kind === "parachute" ? 5 : 2);
const point = (x: number, y: number) => ({ x: Math.round(x), y: Math.round(y) });

const position = (frame: number, drop: Drop) => {
  const { start, release, land, kind, x, y } = drop;
  if (frame < release) {
    const p = interpolate(frame, [start + lift, release - 4], [0, 1], { ...clamp, easing: smooth });
    const sway = kind === "parachute" ? 20 * Math.sin(p * 2 * Math.PI) : 0;
    // Carry Clawd around the corner of the prompt before dragging down.
    const down = kind === "jets" ? p ** 3 : 1 - (1 - p) ** 2;
    return point(home.x + (x - home.x) * p + sway, home.y + (y - home.y) * down - 6 * Math.sin(Math.PI * p));
  }
  if (frame >= land) {
    const hop = tick(frame - land) - hopTick(drop);
    return point(home.x, home.y - ([2, 3, 2][hop] ?? 0));
  }

  const p = (frame - release) / (land - release);
  if (kind === "jets") {
    // Dip on ignition, brake above the ledge, then descend vertically.
    const peak = home.y - 20;
    return point(
      interpolate(p, [0.14, 0.8], [x, home.x], { ...clamp, easing: smooth }),
      p < 0.74
        ? interpolate(p, [0, 0.14, 0.74], [y, y + 7, peak], { easing: smooth })
        : interpolate(p, [0.74, 1], [peak, home.y]),
    );
  }
  if (kind === "parachute") {
    return point(x + (home.x - x) * p - 6 * Math.sin(2 * Math.PI * p), y + (home.y - y) * p);
  }
  return point(x + (home.x - x) * p, y + (home.y - y) * p - 36 * p * (1 - p));
};

const Cursor = ({ frame, drop }: { frame: number; drop: Drop }) => {
  const { start, release } = drop;
  const held = frame >= start + grab && frame < release;
  const hover = frame >= start + grab - 6 && frame < start + grab;
  const grip = position(Math.min(frame, release), drop);
  const move =
    frame < release
      ? interpolate(frame, [start + 4, start + grab - 6], [0, 1], { ...clamp, easing: smooth })
      : interpolate(frame, [release, release + 23], [1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const x = Math.round(park.x + (grip.x - park.x) * move);
  const y = Math.round(park.y + (grip.y - 6 - park.y) * move);
  return (
    <g transform={`translate(${x} ${y})`} shapeRendering="geometricPrecision" strokeLinejoin="round">
      {held || hover ? (
        <path
          transform="scale(0.44)"
          fill="white"
          stroke="black"
          strokeWidth={1.7}
          d={
            hover
              ? "M-6 5L-11-2Q-11-6-7-4L-5-1L-7-10Q-6-14-3-11L-1-5V-13Q1-16 3-13V-5L5-11Q9-13 9-9L7-3L10-7Q14-8 13-4L10 5Q3 14-6 5Z"
              : "M-7 5L-10-2Q-10-6-6-5V-7Q-4-10-2-7V-8Q0-11 2-8V-7Q5-10 6-6V-5Q10-7 10-3L9 4Q2 13-7 5Z"
          }
        />
      ) : (
        <path fill="black" stroke="white" d="M0 0V10L3 7L6 12L8 11L5 6H9Z" />
      )}
    </g>
  );
};

const canopyAt = (air: number, landed: number) => {
  if (landed < 0) {
    return { half: [5, 10, 19][air] ?? 18, height: [7, 9][air] ?? 12, bottom: -31, x: 0 };
  }
  if (landed < 2) return { half: 18, height: 9, bottom: landed === 0 ? -26 : -23, x: 0 };
  if (landed < 5) return { half: 14, height: 8, bottom: -14, x: 0 };
  const slide = landed - 5;
  return { half: 14, height: 7 - 2 * slide, bottom: [-10, -5, 0][slide], x: -9 * (slide + 1) };
};

const Parachute = ({ air, landed }: { air: number; landed: number }) => {
  if (landed >= 8) return null;
  const { half, height, bottom, x } = canopyAt(air, landed);
  return (
    <>
      {landed < 0 &&
        [-1, 1].map((side) => (
          <g key={side} fill="#939393" transform={`scale(${side} 1)`}>
            {Array.from({ length: 11 }, (_, i) => (
              <g key={i} transform={`translate(0 ${bottom + i})`}>
                <rect x={Math.round(interpolate(i, [0, 10], [half - 1, 11]))} width={1} height={1} />
                <rect x={Math.round(interpolate(i, [0, 10], [half * 0.4, 9]))} width={1} height={1} />
              </g>
            ))}
          </g>
        ))}
      <g transform={`translate(${x} ${bottom})`}>
        {Array.from({ length: height }, (_, i) => {
          const w = Math.round(half * Math.sqrt(1 - ((i + 0.5) / height) ** 2));
          const stripe = Math.round(w / 5);
          return (
            <g key={i} transform={`translate(0 ${-1 - i})`}>
              <rect x={-w} width={2 * w} height={1} fill="#BC5841" />
              <rect x={-3 * stripe} width={2 * stripe} height={1} fill="#EADABB" />
              <rect x={stripe} width={2 * stripe} height={1} fill="#EADABB" />
            </g>
          );
        })}
      </g>
    </>
  );
};

const Jets = ({ frame, drop }: { frame: number; drop: Drop }) => {
  const { x, y } = position(frame, drop);
  const flame = [3, 6, 4, 8][tick(frame - drop.release) % 4];
  return (
    <>
      {[-11, 11].map((side) => (
        <g key={side} transform={`translate(${side} 0)`}>
          {/* Sample past nozzle positions so exhaust follows the turn. */}
          {[3, 6, 9, 12, 15].map((age, i) => {
            const time = frame - age;
            if (time < drop.release || time >= drop.land) return null;
            const old = position(time, drop);
            const size = 3 - Math.floor(i / 2);
            return (
              <rect key={age} x={old.x - x - 1} y={old.y - y + age} width={size} height={size} fill="#888" />
            );
          })}
          {frame < drop.land && (
            <>
              <rect x={-2} y={-18} width={4} height={12} fill="#777" />
              <rect x={-1} y={-17} width={3} height={10} fill="#AAA" />
              <rect x={-1} y={-5} width={2} height={flame + 2} fill="#EA8750" />
              <rect x={-1} y={-5} width={1} height={flame} fill="#FFCF70" />
            </>
          )}
        </g>
      ))}
    </>
  );
};

const LandingDust = ({ age }: { age: number }) => {
  const size = 3 - Math.floor(age / 2);
  return (
    <g fill="#8A8A8A">
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <rect x={8 + 4 * age} y={-3 - Math.min(2, age)} width={size} height={size} />
          <rect x={8 + 2 * age} y={-3} width={size} height={size} />
        </g>
      ))}
    </g>
  );
};

const poseAt = (frame: number, drop: Drop) => {
  const { start, release, land, kind } = drop;
  if (frame < start + lift) return "idle";
  if (frame < release) return "held";
  if (frame < land) {
    if (kind === "jets") return "jets";
    if (kind === "parachute" && tick(frame - release) >= 3) return "glide";
    return "fall";
  }
  const landed = tick(frame - land);
  if (landed < 2) return "squash";
  if (landed < hopTick(drop)) return "hat";
  return landed < hopTick(drop) + 5 ? "cheer" : "idle";
};

export const ClawdDrop = () => {
  const frame = useCurrentFrame();
  const drop = DROPS.reduce((last, d) => (frame >= d.start ? d : last));
  const { kind, release, land } = drop;
  const { x, y } = position(frame, drop);
  const air = tick(frame - release);
  const landed = tick(frame - land);
  const chute = kind === "parachute" && air >= 0;

  return (
    <svg viewBox="0 0 180 135" width="100%" height="100%" shapeRendering="crispEdges">
      <rect width={180} height={135} fill="#181818" />
      <rect x={12} y={home.y} width={126} height={38} rx={5} fill="#303030" stroke="#404040" />
      <path stroke="#AAA" strokeWidth={2} d="M21 113H29M25 109V117" />
      <circle cx={127} cy={112} r={6} fill="#484848" />
      <path stroke="#AAA" fill="none" d="M127 116V109M124 112L127 109L130 112" />
      <g transform={`translate(${home.x} ${home.y})`}>
        {landed >= 0 && landed < 6 && <LandingDust age={landed} />}
        {chute && landed >= 5 && <Parachute air={air} landed={landed} />}
      </g>
      <g transform={`translate(${x} ${y})`}>
        {kind === "jets" && air >= 0 && frame < land + 16 && <Jets frame={frame} drop={drop} />}
        <FrontClawd pose={poseAt(frame, drop)} tick={tick(frame)} />
        {chute && landed < 5 && <Parachute air={air} landed={landed} />}
      </g>
      <Cursor frame={frame} drop={drop} />
    </svg>
  );
};
