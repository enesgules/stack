import { Composition } from "remotion";
import { ClawdDrop } from "./ClawdDrop";
import { ClawdPhone } from "./ClawdPhone";
import { DROP_DURATION, DURATION } from "./timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ClawdPhone"
        component={ClawdPhone}
        durationInFrames={DURATION}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="ClawdDrop"
        component={ClawdDrop}
        durationInFrames={DROP_DURATION}
        fps={60}
        width={1440}
        height={1080}
      />
    </>
  );
};
