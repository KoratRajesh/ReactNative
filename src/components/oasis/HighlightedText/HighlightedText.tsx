import { colors } from '@foundation';
import { useMemo } from 'react';
import StyledText from '../StyledText';
import type { Props } from './types';

const HighlightedText = ({
  text,
  coloredWords,
  color,
  style,
  variant = 'b1-m',
  colorVariant = 'b1-m',
  normalColor = colors.typography.vampireBlack,
  backgroundColor = colors.common.transparent,
  exactMatch = false,
  numberOfLines,
}: Props) => {
  const highlightedParts = useMemo(() => {
    if (!coloredWords || coloredWords.length === 0) {
      return [{ text, isMatch: false, key: 'full-text' }];
    }

    const regexString = exactMatch
      ? `\\b(${coloredWords.join('|')})\\b` // whole word match
      : `(${coloredWords.join('|')})`; // partial match existing
    const regex = new RegExp(regexString, 'gi');
    const parts = text?.split(regex) || [];
    // Create a Set for faster lookup
    const coloredWordsSet = new Set(
      coloredWords.map((word) => word?.toLowerCase())
    );

    return parts.map((part, index) => ({
      text: part,
      isMatch: coloredWordsSet.has(part?.toLowerCase()),
      key: `${part}-${index}`,
    }));
  }, [text, coloredWords, exactMatch]);

  const getHighlightedText = () => {
    if (highlightedParts.length === 1 && !highlightedParts[0].isMatch) {
      return (
        <StyledText style={[style, { color: normalColor }]} variant={variant}>
          {text}
        </StyledText>
      );
    }

    return highlightedParts.map(({ text: part, isMatch, key }) =>
      isMatch ? (
        <StyledText
          key={key}
          style={[style, { color, backgroundColor }]}
          variant={colorVariant}
        >
          {part}
        </StyledText>
      ) : (
        <StyledText
          key={key}
          style={[style, { color: normalColor }]}
          variant={variant}
        >
          {part}
        </StyledText>
      )
    );
  };

  return (
    <StyledText numberOfLines={numberOfLines} style={style}>
      {getHighlightedText()}
    </StyledText>
  );
};

export default HighlightedText;
