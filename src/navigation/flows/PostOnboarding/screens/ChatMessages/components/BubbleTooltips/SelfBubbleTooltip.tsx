import { Path, Svg } from 'react-native-svg';

import { colors } from '@foundation';

const SelfBubbleTooltip = () => {
  return (
    <Svg fill="none" height={7} width={10}>
      <Path
        d="M8 1.5C4 1.5 1 1 .7 1 .5 4 .5 3.71 0 5.71c2 .6 5.5.29 8-4.21Z"
        fill={colors._newColors.common.white}
      />
      <Path
        d="M1.1 1c2.9.5 5.4.5 7.4 0C7 3 5 6 1 6.5"
        stroke={colors._newColors.typography.tDisabled}
        strokeWidth={0.8}
      />
    </Svg>
  );
};

export default SelfBubbleTooltip;
