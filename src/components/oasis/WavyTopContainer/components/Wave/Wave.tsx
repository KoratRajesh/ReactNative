import { Dimensions } from 'react-native';
import Svg, { G, Path, Defs, ClipPath, Rect, Pattern } from 'react-native-svg';

import Show from '../../../Show';

import { colors } from '@foundation';

import type { Props } from './types';

const WINDOW_WIDTH = Dimensions.get('window').width;

const Wave = ({
  color = colors.tidalGreen,
  hasOutline = false,
  width = WINDOW_WIDTH,
}: Props) => {
  return (
    <Svg fill="none" height="15" width="100%">
      <Rect fill="url(#wave)" height="15" width={width} x="0" y="0" />
      <Defs>
        <ClipPath id="cycleBox">
          <Path d="M0 0h62.4v14H0z" fill="none" transform="translate(0 .5)" />
        </ClipPath>

        <Pattern
          height="15"
          id="wave"
          patternUnits="userSpaceOnUse"
          viewBox="0 0 62 15"
          width="62"
          x="0"
          y="0"
        >
          <G clipPath="url(#cycleBox)">
            <Path
              d="M28.293 1.082c-2.052.28-3.995.899-5.999 1.907-1.615.813-2.671 1.481-5.84 3.667-1.47 1.02-3.243 2.198-3.947 2.623-3.51 2.112-6.97 3.205-10.71 3.363L0 12.715V14.5h62.171V12.715l-1.906-.073c-3.194-.11-5.744-.753-8.73-2.198-1.907-.923-3.206-1.724-6.364-3.934-4.371-3.06-6.739-4.299-9.52-5.003a19.561 19.561 0 0 0-7.358-.425Z"
              fill={color}
            />
            <Show when={hasOutline}>
              <Path
                d="M28.147.948c-2.32.328-4.396 1.02-6.715 2.234-1.603.838-2.768 1.579-5.828 3.716-1.263.886-2.83 1.93-3.461 2.307-3.449 2.1-6.74 3.145-10.407 3.303L0 12.58v1.906h1.214c3.34 0 7.286-1.056 10.565-2.817.631-.352 2.161-1.312 3.4-2.15 5.136-3.472 6.01-4.03 7.37-4.723 2.611-1.324 4.833-1.93 7.565-2.052 3.558-.158 6.825.656 10.127 2.55.741.413 2.271 1.396 3.4 2.198 3.485 2.416 5.149 3.473 6.8 4.335 3.473 1.785 6.849 2.647 10.37 2.66h1.36v-1.944h-1.299c-3.12-.012-6.484-.85-9.423-2.368-1.445-.74-3.023-1.748-5.61-3.545-5.051-3.534-7.492-4.748-11.05-5.501C33.2.79 29.847.705 28.147.948Z"
                fill={colors.black}
              />
            </Show>
          </G>
        </Pattern>
      </Defs>
    </Svg>
  );
};

export default Wave;
