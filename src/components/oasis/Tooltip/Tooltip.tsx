import { View } from 'react-native';

import Show from '../Show';
import StyledText from '../StyledText';
import Tip from './Tip';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';

const TIP_SIZE = dimensions[4.5];

const Tooltip = ({
  label,
  heading,
  headingIcon,
  colorScheme = 'yellow',
  tipPosition = 'down',
  tipXOffset = dimensions[4],
}: Props) => {
  const { backgroundColors, contentColor, tipColor } =
    colorSchemes[colorScheme];
  const isTipUpwards = tipPosition === 'up';

  const wrapperStyle = {
    marginTop: isTipUpwards ? TIP_SIZE : 0,
    marginBottom: isTipUpwards ? 0 : TIP_SIZE,
    width: '100%',
  };
  const contentStyle = { color: contentColor };
  const tipWrapperStyle = { left: tipXOffset };

  const hasHeadingWrapper = !!headingIcon && !!heading;

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View
        style={[
          styles.tipWrapper,
          tipWrapperStyle,
          tipPosition === 'up' ? styles.topTipWrapper : styles.bottomTipWrapper,
        ]}
      >
        <Tip color={tipColor} size={TIP_SIZE} />
      </View>

      <LinearGradient
        colors={backgroundColors}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.innerWrapper}
      >
        <Show when={hasHeadingWrapper}>
          <View style={styles.headingWrapper}>
            <Show when={!!headingIcon}>{headingIcon!}</Show>
            <Show when={!!heading}>
              <StyledText style={contentStyle} variant="h4">
                {heading}
              </StyledText>
            </Show>
          </View>
        </Show>
        <View style={styles.headingWrapper}>
          <Show when={!!headingIcon}>{headingIcon!}</Show>
          <StyledText style={contentStyle} variant="b2-m">
            {label}
          </StyledText>
        </View>
      </LinearGradient>
    </View>
  );
};

export default Tooltip;
