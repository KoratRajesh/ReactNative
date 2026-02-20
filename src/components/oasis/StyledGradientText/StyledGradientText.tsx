import React, { useCallback, useId, useMemo, useState } from 'react';
import type {
  NativeSyntheticEvent,
  TextLayoutEventData,
  TextLayoutLine,
} from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { textVariants } from '@foundation';
import type { Props } from './types';

const StyledGradientText = ({
  children,
  colors,
  start = { x: 0, y: 0 },
  end = { x: 0, y: 1 },
  variant = 'b1-m',
  style,
  numberOfLines,
}: Props) => {
  const [layoutInfo, setLayoutInfo] = useState<{
    width: number;
    height: number;
    lines: TextLayoutLine[];
  } | null>(null);

  const textAlign = StyleSheet.flatten([style])?.textAlign || 'left';
  const gradientId = useId();
  const fontStyle = textVariants[variant];
  const buffer = 16;

  const handleTextLayout = useCallback(
    (e: NativeSyntheticEvent<TextLayoutEventData>) => {
      const { lines } = e.nativeEvent;
      if (lines.length > 0) {
        const maxWidth = Math.max(...lines.map((l) => l.width));
        const totalHeight = lines.reduce((acc, l) => acc + l.height, 0);

        setLayoutInfo({
          height: Math.ceil(totalHeight),
          lines,
          width: Math.ceil(maxWidth),
        });
      }
    },
    []
  );

  const extraStyle = useMemo(
    () => ({
      opacity: 0,
      paddingHorizontal: textAlign === 'center' ? buffer / 2 : 0,
      paddingRight: textAlign === 'center' ? 0 : buffer,
    }),
    [textAlign, buffer]
  );

  const layoutWrap = useMemo(
    () =>
      ({
        alignItems:
          textAlign === 'center'
            ? 'center'
            : textAlign === 'right'
            ? 'flex-end'
            : 'flex-start',
      } as const),
    [textAlign]
  );

  const textAnchor = useMemo(() => {
    return textAlign === 'center'
      ? 'middle'
      : textAlign === 'right'
      ? 'end'
      : 'start';
  }, [textAlign]);

  const xValue = useMemo(() => {
    if (!layoutInfo) return 0;
    return textAlign === 'center'
      ? (layoutInfo.width + buffer) / 2
      : textAlign === 'right'
      ? layoutInfo.width
      : 0;
  }, [textAlign, layoutInfo, buffer]);

  return (
    <View style={[style, { minHeight: fontStyle.lineHeight }]}>
      {/* Invisible text to reserve space in layout */}
      <Text
        numberOfLines={numberOfLines}
        style={[fontStyle, extraStyle]}
        onTextLayout={handleTextLayout}
      >
        {children}
      </Text>

      {layoutInfo !== null && (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, layoutWrap]}
        >
          <Svg
            height={layoutInfo.height}
            style={{ overflow: 'visible' }}
            width={layoutInfo.width + buffer}
          >
            <Defs>
              <LinearGradient
                gradientUnits="userSpaceOnUse"
                id={gradientId}
                x1={`${start.x * layoutInfo.width}`}
                x2={`${end.x * layoutInfo.width}`}
                y1={`${start.y * layoutInfo.height}`}
                y2={`${end.y * layoutInfo.height}`}
              >
                {colors.map((color, index) => {
                  const offset = `${(index / (colors.length - 1)) * 100}%`;
                  return (
                    <Stop
                      key={`${color}-${offset}`}
                      offset={offset}
                      stopColor={color}
                      stopOpacity="1"
                    />
                  );
                })}
              </LinearGradient>
            </Defs>
            {layoutInfo.lines.map((line, index) => (
              <SvgText
                key={`${index}-${line.text}`}
                fill={`url(#${gradientId})`}
                fontFamily={fontStyle.fontFamily}
                fontSize={fontStyle.fontSize}
                letterSpacing={fontStyle.letterSpacing}
                textAnchor={textAnchor}
                x={xValue}
                y={line.y + line.ascender}
              >
                {line.text}
              </SvgText>
            ))}
          </Svg>
        </View>
      )}
    </View>
  );
};

export default React.memo(StyledGradientText);
