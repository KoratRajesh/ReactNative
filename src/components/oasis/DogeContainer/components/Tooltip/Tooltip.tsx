import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import StyledText from '../../../StyledText';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props, TipProps } from './types';

const DEFAULT_WIDTH = '100%';

const Tooltip = ({
  message,
  backgroundColor = colors.comicYellow,
  width = DEFAULT_WIDTH,
}: Props) => {
  const wrapperStyle = { width };
  const textWrapperStyle = { backgroundColor };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.shadow}>
        <View style={[styles.textWrapper, textWrapperStyle]}>
          <StyledText variant="b2-m">{message}</StyledText>
          <View style={styles.innerTip}>
            <Tip />
          </View>
        </View>
        <View style={styles.tip}>
          <Tip color={colors.black} height={dimensions[5]} />
        </View>
      </View>
    </View>
  );
};

const Tip = ({
  color = colors.comicYellow,
  height = dimensions[3],
}: TipProps) => {
  return (
    <View style={{ aspectRatio: 12 / 8, height }}>
      <Svg fill="none" height="100%" viewBox="0 0 12 8" width="100%">
        <Path
          d="M11.87 0H0c4.5 1.8 6.5 5.8 7.715 8C11.5 4.8 11.5 1.8 11.87 0Z"
          fill={color}
        />
      </Svg>
    </View>
  );
};

export default Tooltip;
