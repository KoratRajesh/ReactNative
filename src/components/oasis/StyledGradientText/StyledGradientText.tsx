import React, { useCallback, useId, useMemo, useState } from 'react';
import type {
  NativeSyntheticEvent,
  TextLayoutEventData,
  TextLayoutLine,
  TextStyle,
} from 'react-native';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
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

  const [containerWidth, setContainerWidth] = useState(0);

  const textAlign = useMemo(() => {
    return (StyleSheet.flatten([style])?.textAlign ||
      'left') as TextStyle['textAlign'];
  }, [style]);

  const minX = useMemo(() => {
    if (!layoutInfo) {
      return 0;
    }
    return Math.min(...layoutInfo.lines.map((l) => l.x));
  }, [layoutInfo]);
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

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  }, []);

  return (
    <View
      style={[style, { minHeight: fontStyle.lineHeight }]}
      onLayout={handleLayout}
    >
      {/* Invisible text to reserve space in layout */}
      <Text
        allowFontScaling={false}
        numberOfLines={numberOfLines}
        style={[fontStyle, { opacity: 0, paddingRight: buffer, textAlign }]}
        onTextLayout={handleTextLayout}
      >
        {children}
      </Text>

      {layoutInfo !== null && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg
            height={layoutInfo.height}
            style={{ overflow: 'visible' }}
            width={containerWidth || layoutInfo.width + buffer}
          >
            <Defs>
              <LinearGradient
                gradientUnits="userSpaceOnUse"
                id={gradientId}
                x1={`${minX + start.x * layoutInfo.width}`}
                x2={`${minX + end.x * layoutInfo.width}`}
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
            {layoutInfo.lines.map((line) => (
              <SvgText
                key={`${line.text}-${line.y}`}
                fill={`url(#${gradientId})`}
                fontFamily={fontStyle.fontFamily}
                fontSize={fontStyle.fontSize}
                letterSpacing={fontStyle.letterSpacing}
                x={line.x}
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
