// The limrun.com logo, "[lim.run]", redrawn as pixel art to match the scene.
// Letters use a 5 x 7 monospace pixel font; the brackets keep the logo's heavier stroke.

const BRACKET = "#FF5100";

const GLYPHS: Record<string, string[]> = {
  l: ["###..", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  i: ["..#..", ".....", "###..", "..#..", "..#..", "..#..", "#####"],
  m: [".....", ".....", "##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  r: [".....", ".....", "#.##.", "##..#", "#....", "#....", "#...."],
  u: [".....", ".....", "#...#", "#...#", "#...#", "#..##", ".##.#"],
  n: [".....", ".....", "#.##.", "##..#", "#...#", "#...#", "#...#"],
};

const TEXT = "lim.run";
const TEXT_X = 6;
const WIDTH = TEXT_X * 2 + TEXT.length * 6 - 1;
// Brackets run three pixels above and below the 7-pixel letters.
const TOP = -3;
const HEIGHT = 13;

const Bracket: React.FC<{ x: number; flip: boolean }> = ({ x, flip }) => {
  const stem = flip ? x + 2 : x;
  return (
    <g fill={BRACKET}>
      <rect x={x} y={TOP} width={4} height={2} />
      <rect x={stem} y={TOP} width={2} height={HEIGHT} />
      <rect x={x} y={TOP + HEIGHT - 2} width={4} height={2} />
    </g>
  );
};

export const LimrunLogo: React.FC<{ pixel: number; color: string }> = ({ pixel, color }) => (
  <svg
    viewBox={`0 ${TOP} ${WIDTH} ${HEIGHT}`}
    width={WIDTH * pixel}
    height={HEIGHT * pixel}
    shapeRendering="crispEdges"
    role="img"
    aria-label="limrun"
  >
    <Bracket x={0} flip={false} />
    <Bracket x={WIDTH - 4} flip />
    <g fill={color}>
      {[...TEXT].flatMap((ch, k) =>
        GLYPHS[ch].flatMap((row, y) =>
          [...row].map((cell, x) =>
            cell === "#" ? (
              <rect key={`${k}-${x}-${y}`} x={TEXT_X + k * 6 + x} y={y} width={1} height={1} />
            ) : null,
          ),
        ),
      )}
    </g>
  </svg>
);
