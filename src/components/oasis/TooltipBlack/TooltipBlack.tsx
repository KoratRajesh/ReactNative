import { View, TextStyle, ViewStyle } from 'react-native';
import Show from '../Show';
import StyledText from '../StyledText';
import { dimensions } from '@foundation';
import { Triangle } from '../../shapes';
import colorSchemes from './colorSchemes';
import type { Props, TipProps } from './types';
import styles from './styles';

const TIP_SIZE = dimensions[2.5];

const Tip = ({ color, size = dimensions[3], tipPosition = 'up' }: TipProps) => (
  <Triangle color={color} position={tipPosition} size={size} />
);

const TooltipBlack = ({
  label,
  trailingIcon,
  colorScheme = 'black',
  tipPosition = 'down',
  // size = 'sm',
  tipXOffset = dimensions[4],
  textCentered = false,
  textVariant = 'b2-m',
  tipSize = TIP_SIZE,
}: Props) => {
  const { backgroundColors, contentColor, tipColor } =
    colorSchemes[colorScheme];
  const isTipUpwards = tipPosition === 'up';

  const wrapperStyle: ViewStyle = {
    marginTop: isTipUpwards ? TIP_SIZE : 0,
    marginBottom: isTipUpwards ? 0 : TIP_SIZE,
    width: '100%',
  };

  const contentStyle: TextStyle = {
    color: contentColor,
    textAlign: textCentered ? 'center' : 'left',
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View
        style={[
          styles.tipWrapper,
          { left: tipXOffset },
          isTipUpwards ? styles.topTipWrapper : styles.bottomTipWrapper,
        ]}
      >
        <Tip color={tipColor} size={tipSize} tipPosition={tipPosition} />
      </View>
      <View
        style={[styles.innerWrapper, { backgroundColor: backgroundColors[0] }]}
      >
        <View style={styles.contentWrapper}>
          <StyledText style={contentStyle} variant={textVariant}>
            {label}
          </StyledText>
          <Show when={!!trailingIcon}>{trailingIcon!}</Show>
        </View>
      </View>
    </View>
  );
};

export default TooltipBlack;
