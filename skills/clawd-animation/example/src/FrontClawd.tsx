type Pose = "idle" | "held" | "fall" | "glide" | "jets" | "squash" | "hat" | "cheer";

// The origin stays between the feet, even as the body widens on impact.
export const FrontClawd = ({ pose, tick }: { pose: Pose; tick: number }) => {
  const squash = pose === "squash";
  const happy = pose === "cheer" || pose === "glide";
  const raised = happy || pose === "fall" || (pose === "held" && tick % 4 < 2);
  const dangling = pose === "held" || pose === "fall" || pose === "glide";
  const half = squash ? 9 : 8;
  const top = squash ? -12 : -16;
  const leg = squash ? 2 : 4;
  const eye = squash ? 1 : raised || pose === "hat" ? 3 : 2;

  return (
    <g fill="#CE6E58">
      <rect x={-half} y={top} width={2 * half} height={-top - leg} />
      {[-half, -4, 2, half - 2].map((x, i) => (
        <rect key={x} x={x} y={-leg} width={2} height={leg - (dangling && (i + tick) % 2 === 0 ? 1 : 0)} />
      ))}
      {[-half - 4, half].map((x) => (
        <rect key={x} x={x} y={top + (raised ? -4 : 4)} width={4} height={raised ? 6 : 4} />
      ))}
      {[-5, 5].map((x) => (
        <g key={x} fill="#080606" transform={`translate(${x} ${top + 2})`}>
          {happy ? (
            <path d="M-2 2V1H-1V0H1V1H2V2H1V1H-1V2Z" />
          ) : (
            <rect x={-1} y={squash ? 1 : 0} width={2} height={eye} />
          )}
        </g>
      ))}
    </g>
  );
};
