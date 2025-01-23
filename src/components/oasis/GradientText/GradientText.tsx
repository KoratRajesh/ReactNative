import { forwardRef, useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, {
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import { textVariants } from '@foundation';
import type { Props } from './types';

const GradientText = forwardRef<View, Props>(
  ({ children, style, variant = 'b1-m', gradientColors, ...props }, ref) => {
    const fontStyle = textVariants[variant];
    const fontSize = fontStyle.fontSize || 16;
    const fontFamily = fontStyle.fontFamily || 'System';
    const [textLines, setTextLines] = useState<string[]>([]);
    const [viewWidth, setViewWidth] = useState<number>(0);

    useEffect(() => {
      if (viewWidth > 0 && typeof children === 'string') {
        const lines: string[] = [];
        const words = children.split(' ');
        let currentLine = '';

        words.forEach((word) => {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          const testWidth = testLine.length * fontSize * 0.6; // Approximation for character width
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
        style={style}
        onLayout={(e) => setViewWidth(e.nativeEvent.layout.width)}
      >
        {viewWidth > 0 && (
          <Svg height={fontSize * textLines.length * 1.5} width={viewWidth}>
            <Defs>
              <LinearGradient id="textGradient" x1="0" x2="1" y1="0" y2="0">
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
                fill="url(#textGradient)"
                fontFamily={fontFamily}
                fontSize={fontSize}
                textAnchor="start"
                x="0"
                y={(index + 1) * fontSize * 1.5}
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
