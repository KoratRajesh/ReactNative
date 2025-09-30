import React, { forwardRef } from 'react';
import { Text, View } from 'react-native';

import styles from './styles';
import { textVariants } from '@foundation';
import { ensurePositiveFontSize } from '@utils';

import type { Props } from './types';
import Svg, {
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

const StyledText = forwardRef<Text, Props>(
  ({ children, style, variant = 'b1-m', gradientColors, ...props }, ref) => {
    const fontStyle = textVariants[variant];

    if (gradientColors) {
      return (
        <View ref={ref} style={style}>
          <Svg height="24" width="100%">
            <Defs>
              <LinearGradient id="textGradient" x1="0" x2="0" y1="1" y2="0">
                {gradientColors.map((color, index) => (
                  <Stop
                    key={index}
                    offset={`${(index / (gradientColors.length - 1)) * 100}%`}
                    stopColor={color}
                    stopOpacity="1"
                  />
                ))}
              </LinearGradient>
            </Defs>
            <SvgText
              fill="url(#textGradient)"
              fontFamily={fontStyle.fontFamily || 'System'}
              fontSize={ensurePositiveFontSize(fontStyle.fontSize, 20)}
              textAnchor="start"
              x="0"
              y="15"
              {...props}
            >
              {children}
            </SvgText>
          </Svg>
        </View>
      );
    }
    return (
      <Text
        ref={ref}
        style={[styles.text, fontStyle, style]}
        {...props}
        allowFontScaling={false}
      >
        {children}
      </Text>
    );
  }
);

export default React.memo(StyledText);
