import type { ReactNode } from 'react';
import { Platform, TextStyle, View } from 'react-native';
import StyledText from '../StyledText';
import styles from './styles';
import { colors, stroke, typographyShadows } from '@foundation';
import type { Props } from './types';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Text } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';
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

export default OutlinedText;

const OutlinedTextIOS = ({
  children,
  style,
  wrapperStyle,
  outlineThickness = stroke.lg,
  outlineColor = colors.common.black,
  variant = 'h2-pro',
  ...props
}: Props) => {
  const [textDimensions, setTextDimensions] = useState({ width: 0, height: 0 });
  const textRef = useRef<RNText>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fontStyle = textVariants[variant] || {};
  const fontSize = style?.fontSize || fontStyle.fontSize || 20;
  const fontFamily = style?.fontFamily || fontStyle.fontFamily || 'System';
  const fontWeight = style?.fontWeight || '900';
  const lineHeight =
    style?.lineHeight || fontStyle.lineHeight || fontSize * 1.2;
  const letterSpacing = style?.letterSpacing || 0.4;
  const textColor =
    style?.color || styles.contentColorStyles?.color || colors.common.white;
  const shadowColor = '#050505';
  const shadowOffsetX = 1;
  const shadowOffsetY = 1;
  const shadowOpacity = 1;

  const measureText = useCallback(() => {
    if (textRef.current) {
      textRef.current.measure(
        (_x: number, _y: number, width: number, height: number) => {
          const currentWidth = width + outlineThickness * 2 + shadowOffsetX;
          const currentHeight = height + outlineThickness * 2 + shadowOffsetY;
          setTextDimensions({
            width: currentWidth,
            height: currentHeight,
          });
        }
      );
    }
  }, [outlineThickness, shadowOffsetX, shadowOffsetY]);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      measureText();
    }, 1000);

    // Cleanup
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [
    children,
    fontSize,
    fontFamily,
    fontWeight,
    lineHeight,
    letterSpacing,
    outlineThickness,
    measureText,
  ]);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      {textDimensions.width > 0 && textDimensions.height > 0 ? (
        <Svg height={textDimensions.height} width={textDimensions.width}>
          <SvgText
            fill={shadowColor}
            fillOpacity={shadowOpacity}
            fontFamily={fontFamily}
            fontSize={fontSize}
            fontWeight={fontWeight}
            letterSpacing={letterSpacing}
            textAnchor="middle"
            x={textDimensions.width / 2 + shadowOffsetX}
            y={textDimensions.height / 2 + fontSize / 3}
            {...props}
          >
            {children}
          </SvgText>
          <SvgText
            fill={textColor}
            fontFamily={fontFamily}
            fontSize={fontSize}
            fontWeight={fontWeight}
            letterSpacing={letterSpacing}
            stroke={outlineColor}
            strokeWidth={outlineThickness}
            textAnchor="middle"
            x={textDimensions.width / 2}
            y={textDimensions.height / 2 + fontSize / 3}
            {...props}
          >
            {children}
          </SvgText>
        </Svg>
      ) : (
        <Text
          ref={textRef}
          style={[
            {
              fontSize,
              fontFamily,
              fontWeight,
              lineHeight,
              letterSpacing,
              position: 'absolute',
              opacity: 0,
            },
            style,
          ]}
        >
          {children}
        </Text>
      )}
    </View>
  );
};
