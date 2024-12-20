import { TextStyle, View, ViewStyle } from 'react-native';

import Show from '../Show';
import StyledText from '../StyledText';
import Tip from './Tip';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { dimensions, innerShadows } from '@foundation';

import type { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { InnerShadowView } from '../ShadowView';
import FastImage from 'react-native-fast-image';

const TIP_SIZE = dimensions[4.5];

const Tooltip = ({
  label,
  heading,
  headingIcon,
  trailingIcon,
  colorScheme = 'black',
  tipPosition = 'down',
  size = 'sm',
  tipXOffset = dimensions[4],
  textCentered = false,
  textVariant = 'h4',
  tipSize = TIP_SIZE,
  headingWrapExtraStyle,
  innerWrapExtraStyle,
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
  const tipWrapperStyle = { left: tipXOffset };
  const shadowStyle: ViewStyle = {
    backgroundColor: backgroundColors[0],
    borderWidth: 0,
  };
  const innerStyles: ViewStyle = {
    paddingVertical: dimensions[size == 'lg' ? 3 : 2],
  };

  const hasHeadingWrapper = !!headingIcon && !!heading;

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <InnerShadowView
        shadowOffset={innerShadows['xs']}
        style={{
          ...styles.innerWrapper,
          ...shadowStyle,
          ...innerStyles,
          ...innerWrapExtraStyle,
        }}
      >
        <LinearGradient
          colors={backgroundColors}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
        >
          <Show when={hasHeadingWrapper}>
            <View style={[styles.headingWrapper, headingWrapExtraStyle]}>
              <Show when={!!headingIcon}>{headingIcon!}</Show>
              <Show when={!!heading}>
                <StyledText style={contentStyle} variant="h4">
                  {heading}
                </StyledText>
              </Show>
            </View>
          </Show>
          <View style={[styles.headingWrapper, headingWrapExtraStyle]}>
            <Show when={!!headingIcon}>{headingIcon!}</Show>
            <StyledText style={contentStyle} variant={textVariant ?? 'b2-m'}>
              {label}
            </StyledText>
            <Show when={!!trailingIcon}>{trailingIcon!}</Show>
          </View>
        </LinearGradient>
      </InnerShadowView>
      <View
        style={[
          styles.tipWrapper,
          tipWrapperStyle,
          tipPosition === 'up' ? styles.topTipWrapper : styles.bottomTipWrapper,
        ]}
      >
        <Show
          when={colorScheme === 'green'}
          fallback={
            <Tip color={tipColor} size={tipSize} tipPosition={tipPosition} />
          }
        >
          <FastImage
            source={require('@images/profile-verification-screen/tip-green.webp')}
            style={styles.tipImage}
          />
        </Show>
      </View>
    </View>
  );
};

export default Tooltip;
