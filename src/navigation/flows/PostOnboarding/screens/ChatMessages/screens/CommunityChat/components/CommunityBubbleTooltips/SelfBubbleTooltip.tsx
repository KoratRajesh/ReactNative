import { View } from 'react-native';
import { Mask, Path, Svg } from 'react-native-svg';

import type { Props } from './types';

const SelfBubbleTooltip = ({ size }: Props) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      <Svg fill="none" height={'100%'} viewBox="0 0 101 101" width={'100%'}>
        <Mask
          fill="#000"
          height={101}
          id="a"
          maskUnits="userSpaceOnUse"
          width={93}
          x={7.30469}
          y={-0.30957}
        >
          <Path
            d="M7.30469 -0.30957H100.30469V100.69043H7.30469z"
            fill="#fff"
          />
          <Path
            clipRule="evenodd"
            d="M15.382 7.69h67.67c8.678 0 12.564 10.886 5.848 16.381L15.382 84.222V7.69z"
            fillRule="evenodd"
          />
        </Mask>
        <Path
          clipRule="evenodd"
          d="M15.382 7.69h67.67c8.678 0 12.564 10.886 5.848 16.381L15.382 84.222V7.69z"
          fill="#fff"
          fillRule="evenodd"
        />
        <Path
          d="M15.382 7.69H7.69V-.002h7.692V7.69zM88.9 24.071l-4.871-5.953 4.87 5.953zM15.382 84.222l4.871 5.954L7.69 100.454V84.222h7.692zm0-84.224h67.67v15.385h-67.67V-.002zm67.67 0c15.907 0 23.03 19.954 10.719 30.027l-9.742-11.907c.383-.314.496-.581.545-.776.06-.245.058-.578-.07-.936a1.65 1.65 0 00-.539-.768c-.16-.12-.417-.255-.913-.255V-.002zm10.719 30.027l-73.518 60.15-9.742-11.906 73.518-60.151 9.742 11.907zM7.69 84.222V7.69h15.384v76.532H7.69z"
          fill="#BDD5E5"
          mask="url(#a)"
        />
        <Path d="M15.387 7.691H.002v87.814l15.385-11.38V7.69z" fill="#fff" />
      </Svg>
    </View>
  );
};

export default SelfBubbleTooltip;
