import { View } from 'react-native';

import Show from '../Show';
import StyledText from '../StyledText';
import Tip from './Tip';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { dimensions } from '@foundation';

import type { Props } from './types';

const TIP_SIZE = dimensions[4.5];

const Tooltip = ({
  label,
  heading,
  headingIcon,
  colorScheme = 'green',
  tipPosition = 'down',
  tipXOffset = dimensions[4],
}: Props) => {
  const { backgroundColor, contentColor } = colorSchemes[colorScheme];
  const isTipUpwards = tipPosition === 'up';

  const wrapperStyle = {
    marginTop: isTipUpwards ? TIP_SIZE : 0,
    marginBottom: isTipUpwards ? 0 : TIP_SIZE,
  };
  const innerWrapperStyle = { backgroundColor };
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
        <Tip color={backgroundColor} size={TIP_SIZE} />
      </View>

      <View style={[styles.innerWrapper, innerWrapperStyle]}>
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
        <StyledText style={contentStyle} variant="b2-m">
          {label}
        </StyledText>
      </View>
    </View>
  );
};

export default Tooltip;
