import { Composition } from "remotion";
import { ClawdPhone } from "./ClawdPhone";
import { DURATION } from "./timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ClawdPhone"
      component={ClawdPhone}
      durationInFrames={DURATION}
      fps={30}
      width={1080}
      height={1080}
    />
  );
};
