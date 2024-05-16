import { Path, Svg } from 'react-native-svg';

import { colors } from '@foundation';

const COLOR = '#80A60F';

const OtherUserBubbleTooltip = () => {
  return (
    <Svg fill="none" height={7} width={10}>
      <Path
        d="M2 1.5c4 0 7-.5 7.3-.5.2 3 .2 3 .7 5-.7.5-5.5 0-8-4.5Z"
        fill={colors._newColors.background.tidalGreen}
      />
      <Path
        d="M8.8 1c-2.9.5-5.3.5-7.3 0 1.5 2 3 5 7 5.5"
        stroke={COLOR}
        strokeWidth={0.8}
      />
    </Svg>
  );
};

export default OtherUserBubbleTooltip;
