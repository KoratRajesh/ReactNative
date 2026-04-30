import { forwardRef, useEffect, useState, useId } from 'react';
import { View } from 'react-native';
import Svg, {
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import { textVariants } from '@foundation';
import { ensurePositiveFontSize } from '@utils';
import type { Props } from './types';

const GradientText = forwardRef<View, Props>(
  (
    {
      children,
      style,
      variant = 'b1-m',
      gradientColors,
      isHorizontal = false,
      fontSize: fontSizeProp,
      fontFamily: fontFamilyProp,
      lineHeight: lineHeightProp,
      letterSpacing: letterSpacingProp,
      ...props
    },
    ref
  ) => {
    const gradientId = useId();
    const fontStyle = textVariants[variant];
    const fontSize = ensurePositiveFontSize(
      fontSizeProp ?? fontStyle.fontSize,
      16
    );
    const fontFamily = fontFamilyProp ?? fontStyle.fontFamily ?? 'System';
    const lineHeight = lineHeightProp ?? fontStyle.lineHeight ?? fontSize * 1.2;
    const letterSpacing = letterSpacingProp ?? fontStyle.letterSpacing ?? 0;
    const [textLines, setTextLines] = useState<string[]>([]);
    const [viewWidth, setViewWidth] = useState<number>(0);

    useEffect(() => {
      if (viewWidth > 0 && typeof children === 'string') {
        const lines: string[] = [];
        const words = children.split(' ');
        let currentLine = '';

        words.forEach((word) => {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          const testWidth = testLine.length * fontSize * 0.6; // Approximate character width
          if (testWidth < viewWidth) {
            currentLine = testLine;
          } else {
            if (currentLine) lines.push(currentLine);
            currentLine = word;
          }
        });

        if (currentLine) lines.push(currentLine);
        setTextLines(lines);
      }
    }, [children, viewWidth, fontSize]);

    return (
      <View
        ref={ref}
        style={[style, { height: textLines.length * lineHeight }]} // Ensure View adjusts dynamically
        onLayout={(e) => setViewWidth(e.nativeEvent.layout.width)}
      >
        {viewWidth > 0 && (
          <Svg height={textLines.length * lineHeight} width={viewWidth}>
            <Defs>
              <LinearGradient
                id={gradientId}
                x1="0"
                x2={isHorizontal ? '1' : '0'}
                y1="0"
                y2={isHorizontal ? '0' : '1'}
              >
                {gradientColors.map((color, index) => (
                  <Stop
                    key={index}
                    offset={`${(index / (gradientColors.length - 1)) * 100}%`}
                    stopColor={color}
                  />
                ))}
              </LinearGradient>
            </Defs>
            {textLines.map((line, index) => (
              <SvgText
                key={index}
                fill={`url(#${gradientId})`}
                fontFamily={fontFamily}
                fontSize={fontSize}
                letterSpacing={letterSpacing}
                textAnchor="start"
                x="0"
                y={index * lineHeight + fontSize} // Adjusted to prevent cut-off
                {...props}
              >
                {line}
              </SvgText>
            ))}
          </Svg>
        )}
      </View>
    );
  }
);

export default GradientText;
