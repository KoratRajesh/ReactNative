import { LayoutChangeEvent, Platform, TextStyle, View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';
import { colors, stroke, typographyShadows } from '@foundation';
import React, { useCallback, useRef, useState } from 'react';

import type { Props } from './types';
import type { ReactNode } from 'react';
import StyledText from '../StyledText';
import { Text } from 'react-native';
import { getSafeFontSize } from '@utils';
import styles from './styles';
import { textVariants } from '@foundation';

const TOTAL_OUTLINE_DIRECTIONS = 12;

const OutlinedText = ({
  children,
  style,
  shadowVariant,
  wrapperStyle,
  outlineThickness = stroke.lg,
  outlineColor = colors.common.black,
  variant = 'h2-pro',
  ...props
}: Props) => {
  if (Platform.OS === 'ios') {
    return (
      <OutlinedTextIOS
        outlineThickness={outlineThickness}
        shadowVariant={shadowVariant}
        style={style}
        variant={variant}
        wrapperStyle={wrapperStyle}
        {...props}
      >
        {children}
      </OutlinedTextIOS>
    );
  }
  const outlines: ReactNode[] = [];
  let shadowStyles: Pick<
    TextStyle,
    'textShadowColor' | 'textShadowOffset' | 'textShadowRadius'
  > | null = null;
  if (shadowVariant) {
    const shadowAttributes = typographyShadows[shadowVariant];
    shadowStyles = {
      textShadowColor: shadowAttributes.color,
      textShadowRadius: Platform.select({
        ios: 0,
        android: 0.0001,
      }),
      textShadowOffset: {
        height: shadowAttributes.y,
        width: shadowAttributes.x,
      },
    };
  }

  for (let i = 0; i < TOTAL_OUTLINE_DIRECTIONS; i++) {
    const xOffset =
      outlineThickness * Math.sin((i * 2 * Math.PI) / TOTAL_OUTLINE_DIRECTIONS);
    const yOffset =
      outlineThickness * Math.cos((i * 2 * Math.PI) / TOTAL_OUTLINE_DIRECTIONS);

    const outlineStyle: TextStyle = {
      ...style,
      ...shadowStyles,
      ...styles.outline,
      color: outlineColor,
      transform: [{ translateX: xOffset }, { translateY: yOffset }],
    };

    outlines.push(
      <StyledText
        key={i}
        selectable={false}
        style={outlineStyle}
        variant={variant}
        {...props}
      >
        {children}
      </StyledText>
    );
  }

  const textStyle = {
    ...styles.contentColorStyles,
    ...style,
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      {outlines}
      <StyledText style={textStyle} variant={variant} {...props}>
        {children}
      </StyledText>
    </View>
  );
};

export default React.memo(OutlinedText);

const OutlinedTextIOS = React.memo(
  ({
    children,
    style,
    wrapperStyle,
    outlineThickness = stroke.lg,
    outlineColor = colors.common.black,
    variant = 'h2-pro',
    ...props
  }: Props) => {
    outlineThickness = (outlineThickness || 1) * 2.2;
    const [textDimensions, setTextDimensions] = useState({
      width: 0,
      height: 0,
    });
    const textRef = useRef<Text>(null);

    const fontStyle = textVariants[variant] || {};
    const fontSize = getSafeFontSize(style, fontStyle.fontSize || 20);
    const fontFamily = style?.fontFamily || fontStyle.fontFamily || 'System';
    const fontWeight = style?.fontWeight || '900';
    const lineHeight =
      style?.lineHeight || fontStyle.lineHeight || fontSize * 1.2;
    const letterSpacing = style?.letterSpacing || 0.4;
    const textColor =
      style?.color || styles.contentColorStyles?.color || colors.common.white;
    const shadowColor = '#050505';
    const shadowOffsetX = 1;
    const shadowOpacity = 1;

    const handleLayout = useCallback((e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      setTextDimensions((prev) => {
        if (prev.width !== width || prev.height !== height) {
          return { width, height };
        }
        return prev;
      });
    }, []);

    return (
      <View style={[styles.wrapper, wrapperStyle]}>
        <Text
          ref={textRef}
          allowFontScaling={false}
          style={[
            {
              fontSize,
              fontFamily,
              fontWeight,
              lineHeight,
              letterSpacing,
              color: colors.common.transparent,
              opacity: textDimensions.width > 0 ? 0 : 1,
              zIndex: -1,
            },
            style,
          ]}
          onLayout={handleLayout}
        >
          {' ' + children + ' '}
        </Text>

        {textDimensions.width > 0 && textDimensions.height > 0 && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: textDimensions.width,
              height: textDimensions.height,
              pointerEvents: 'none',
            }}
          >
            <Svg
              height={textDimensions.height}
              width={textDimensions.width + 1}
            >
              <SvgText
                fill={shadowColor}
                fillOpacity={shadowOpacity}
                fontFamily={fontFamily}
                fontSize={fontSize}
                fontWeight={fontWeight}
                letterSpacing={letterSpacing}
                stroke={outlineColor}
                strokeWidth={outlineThickness}
                textAnchor="start"
                x={shadowOffsetX}
                y={textDimensions.height / 2 + fontSize / 3}
                {...props}
              >
                {' ' + children + ' '}
              </SvgText>
              <SvgText
                fill={textColor}
                fontFamily={fontFamily}
                fontSize={fontSize}
                fontWeight={fontWeight}
                letterSpacing={letterSpacing}
                textAnchor="start"
                x={0}
                y={textDimensions.height / 2 + fontSize / 3}
                {...props}
              >
                {' ' + children + ' '}
              </SvgText>
            </Svg>
          </View>
        )}
      </View>
    );
  }
);
