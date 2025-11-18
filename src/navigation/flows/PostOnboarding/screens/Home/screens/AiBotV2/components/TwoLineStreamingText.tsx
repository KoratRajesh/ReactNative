import { StyledText } from '@components';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

interface TwoLineStreamingTextProps {
  subtitle: string;
  delay?: number;
  textStyle?: TextStyle;
  containerStyle?: ViewStyle;
}

interface LineData {
  words: string[];
  id: string;
}

const TwoLineStreamingText: React.FC<TwoLineStreamingTextProps> = ({
  subtitle,
  delay = 100,
  textStyle,
  containerStyle,
}) => {
  const [displayedWords, setDisplayedWords] = useState<string[]>([]);
  const [visibleLines, setVisibleLines] = useState<LineData[]>([]);

  const wordIndexRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lineHeightRef = useRef<number>(0);
  const scrollAnimRef = useRef(new Animated.Value(0));
  const containerWidthRef = useRef<number>(0);
  const isScrollingRef = useRef(false);
  const textRef = useRef<Text>(null);
  const previousLineCountRef = useRef<number>(0);
  const visibleLinesRef = useRef<LineData[]>([]);

  // Reset when subtitle changes
  useEffect(() => {
    if (!subtitle) {
      setDisplayedWords([]);
      setVisibleLines([]);
      visibleLinesRef.current = [];
      wordIndexRef.current = 0;
      scrollAnimRef.current.setValue(0);
      isScrollingRef.current = false;
      previousLineCountRef.current = 0;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    // Reset state when new subtitle starts
    const words = subtitle.split(' ').filter((word) => word.length > 0);
    wordIndexRef.current = 0;
    setDisplayedWords([]);
    setVisibleLines([]);
    visibleLinesRef.current = [];
    scrollAnimRef.current.setValue(0);
    isScrollingRef.current = false;
    previousLineCountRef.current = 0;

    // Stream words one by one
    const streamWord = () => {
      if (wordIndexRef.current < words.length) {
        const newWord = words[wordIndexRef.current];
        setDisplayedWords((prev) => [...prev, newWord]);
        wordIndexRef.current += 1;
        timeoutRef.current = setTimeout(streamWord, delay);
      }
    };

    streamWord();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [subtitle, delay]);

  // Handle container layout to get width
  const handleContainerLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    containerWidthRef.current = width;
  };

  // Handle text layout to measure line height
  const handleTextLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    if (lineHeightRef.current === 0 && height > 0) {
      lineHeightRef.current = height;
    }
  };

  // Measure text and determine line breaks, handle scrolling
  useEffect(() => {
    if (displayedWords.length === 0 || containerWidthRef.current === 0) {
      return;
    }

    // Estimate line breaks based on container width
    const fontStyle = textStyle?.fontSize || 16;
    const fontSize = typeof fontStyle === 'number' ? fontStyle : 16;
    const avgCharWidth = fontSize * 0.5;
    const padding = (containerStyle?.padding as number) || 32;
    const availableWidth = containerWidthRef.current - padding * 2;
    const estimatedCharsPerLine = Math.max(
      13,
      Math.floor(availableWidth / avgCharWidth)
    );

    // Build lines by estimating when text wraps
    const lines: LineData[] = [];
    let currentLine: string[] = [];
    let currentLineText = '';

    displayedWords.forEach((word) => {
      const testText = currentLineText ? `${currentLineText} ${word}` : word;
      const estimatedLength = testText.length;

      if (estimatedLength > estimatedCharsPerLine && currentLine.length > 0) {
        lines.push({
          words: [...currentLine],
          id: `line-${lines.length}-${currentLine.join('-')}`,
        });
        currentLine = [word];
        currentLineText = word;
      } else {
        currentLine.push(word);
        currentLineText = testText;
      }
    });

    if (currentLine.length > 0) {
      lines.push({
        words: [...currentLine],
        id: `line-${lines.length}-${currentLine.join('-')}`,
      });
    }

    const currentLineCount = lines.length;
    const previousLineCount = previousLineCountRef.current;

    // Handle scrolling logic
    if (currentLineCount <= 2) {
      setVisibleLines(lines);
      visibleLinesRef.current = lines;
      isScrollingRef.current = false;
      previousLineCountRef.current = currentLineCount;
    } else if (currentLineCount > 2) {
      const lastTwoLines = lines.slice(-2);

      if (currentLineCount > previousLineCount && !isScrollingRef.current) {
        isScrollingRef.current = true;
        setVisibleLines(lastTwoLines);
        visibleLinesRef.current = lastTwoLines;
      } else if (!isScrollingRef.current) {
        setVisibleLines(lastTwoLines);
        visibleLinesRef.current = lastTwoLines;
      }

      previousLineCountRef.current = currentLineCount;
    }
  }, [displayedWords, containerStyle, textStyle]);

  const renderLine = (
    line: LineData,
    index: number,
    isScrolling: boolean = false
  ) => {
    return (
      <Animated.View
        key={line.id}
        style={[styles.lineContainer, isScrolling && styles.scrollingLine]}
      >
        <StyledText
          ref={index === 0 ? textRef : undefined}
          style={textStyle}
          variant="b1-m"
          onLayout={index === 0 ? handleTextLayout : undefined}
        >
          {line.words.join(' ')}
        </StyledText>
      </Animated.View>
    );
  };

  return (
    <View
      style={[styles.container, containerStyle]}
      onLayout={handleContainerLayout}
    >
      <View style={styles.textContainer}>
        {visibleLines.map((line, index) => renderLine(line, index, false))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  lineContainer: {
    marginBottom: 2,
  },
  scrollingLine: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 10,
  },
  textContainer: {
    position: 'relative',
  },
});

export default React.memo(TwoLineStreamingText);
