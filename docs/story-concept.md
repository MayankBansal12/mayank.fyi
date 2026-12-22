# just to see what happens.

A silent film that opens with Mayank’s experiments in chess, paper trading and motion design. The chess positions and trading curves are illustrations, not benchmark results. The next sequence shows the engineering behind Echio’s streaming pipeline and Evol’s voice agent and kiosk. Sketchicon, Snip, Shift and Common lead back to the first C program from [Mayank’s journey](../src/pages/more.tsx). The final portrait reveals that this film was made with AI, too.

Edit the captions and cut points in [story.ts](../src/data/story.ts). Timings are milliseconds from the start of each scene. [SceneArt](../src/components/story/SceneArt.tsx) renders the product demonstrations, Sketchicon artwork and stills from the portfolio. The [illustrations](../src/components/story/engravings.ts) are drawn in layers with a soft background and film grain. They use the same playhead as the captions for pause, seeking and replay.

The portfolio opens directly. “Play the story” loads the film on demand. It can be dismissed at any time; reduced-motion visitors get a manually controlled still-frame version. Natural playback ends with a matched crop into the portfolio portrait. Scrubbing to the last frame (or using reduced motion) holds it for replay or manual exit.

## Registration

The effect never replaces a shot. Short beats in [interference.ts](../src/components/story/interference.ts) use local scene time and can optionally pass over a single word. [Register](../src/components/story/Register.tsx) offsets the ink of the live element inside a narrow moving region: the knight’s eye, the tip of the trading curve, each piece of the reel as it separates. The letters follow slightly behind. Only transforms, opacity, and the registration change; the original scene keeps playing.

The Glitch setting is shared with the homepage for the current tab. Opening the film cancels any page effect. Dismissing the film returns focus to the play button without replaying the arrival effect.
