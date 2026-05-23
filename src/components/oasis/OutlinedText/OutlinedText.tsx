import {
  NativeSyntheticEvent,
  Platform,
  StyleSheet,
  TextLayoutEventData,
  TextLayoutLine,
  TextStyle,
  View,
} from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';
import { colors, stroke, typographyShadows } from '@foundation';
import React, { useCallback, useState } from 'react';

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
    shadowVariant,
    ...props
  }: Props) => {
    outlineThickness = (outlineThickness || 1) * 2.2;
    const [lines, setLines] = useState<TextLayoutLine[]>([]);

    const flatStyle = StyleSheet.flatten(style) || {};
    const fontStyle = textVariants[variant] || {};
    const fontSize = getSafeFontSize(flatStyle, fontStyle.fontSize || 20);
    const fontFamily = flatStyle.fontFamily || fontStyle.fontFamily || 'System';
    const fontWeight = flatStyle.fontWeight || '900';
    const lineHeight =
      flatStyle.lineHeight || fontStyle.lineHeight || fontSize * 1.2;
    const letterSpacing = flatStyle.letterSpacing || 0.4;
    const textColor =
      flatStyle.color ||
      styles.contentColorStyles?.color ||
      colors.common.white;

    let shadowX = 0;
    let shadowY = 0;
    let shadowColor = '#050505';
    let hasShadow = false;

    if (shadowVariant) {
      const shadowAttributes = typographyShadows[shadowVariant];
      if (shadowAttributes) {
        shadowX = shadowAttributes.x;
        shadowY = shadowAttributes.y;
        shadowColor = shadowAttributes.color || '#050505';
        hasShadow = true;
      }
    }

    const handleTextLayout = useCallback(
      (e: NativeSyntheticEvent<TextLayoutEventData>) => {
        setLines(e.nativeEvent.lines);
      },
      []
    );

    return (
      <View style={[styles.wrapper, wrapperStyle]}>
        <Text
          allowFontScaling={false}
          style={[
            {
              fontSize,
              fontFamily,
              fontWeight,
              lineHeight,
              letterSpacing,
              color: colors.common.transparent,
              zIndex: -1,
            },
            style,
          ]}
          onTextLayout={handleTextLayout}
        >
          {' ' + children + ' '}
        </Text>

        {lines.length > 0 && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              pointerEvents: 'none',
            }}
          >
            <Svg height="100%" style={{ overflow: 'visible' }} width="100%">
              {lines.map((line, index) => (
                <React.Fragment key={index}>
                  {hasShadow && (
                    <SvgText
                      fill={shadowColor}
                      fontFamily={fontFamily}
                      fontSize={fontSize}
                      fontWeight={fontWeight}
                      letterSpacing={letterSpacing}
                      stroke={shadowColor}
                      strokeWidth={outlineThickness}
                      textAnchor="start"
                      x={line.x + shadowX}
                      y={line.y + line.ascender + shadowY}
                      {...props}
                    >
                      {line.text}
                    </SvgText>
                  )}
                  <SvgText
                    fill={outlineColor}
                    fontFamily={fontFamily}
                    fontSize={fontSize}
                    fontWeight={fontWeight}
                    letterSpacing={letterSpacing}
                    stroke={outlineColor}
                    strokeWidth={outlineThickness}
                    textAnchor="start"
                    x={line.x}
                    y={line.y + line.ascender}
                    {...props}
                  >
                    {line.text}
                  </SvgText>
                  <SvgText
                    fill={textColor}
                    fontFamily={fontFamily}
                    fontSize={fontSize}
                    fontWeight={fontWeight}
                    letterSpacing={letterSpacing}
                    textAnchor="start"
                    x={line.x}
                    y={line.y + line.ascender}
                    {...props}
                  >
                    {line.text}
                  </SvgText>
                </React.Fragment>
              ))}
            </Svg>
          </View>
        )}
      </View>
    );
  }
);
