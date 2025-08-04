import type { Props } from './types';
import StyledText from '../StyledText';
import { colors } from '@foundation';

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
  const getHighlightedText = () => {
    if (!coloredWords || coloredWords.length === 0) {
      return (
        <StyledText style={[style, { color: normalColor }]} variant={variant}>
          {text}
        </StyledText>
      );
    }
    const regexString = exactMatch
      ? `\\b(${coloredWords.join('|')})\\b` // whole word match
      : `(${coloredWords.join('|')})`; // partial match existing
    const regex = new RegExp(regexString, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) => {
      const isMatch = coloredWords.some(
        (word) => word.toLowerCase() === part.toLowerCase()
      );
      return isMatch ? (
        <StyledText
          key={`${part}-${index}`}
          style={[style, { color, backgroundColor }]}
          variant={colorVariant}
        >
          {part}
        </StyledText>
      ) : (
        <StyledText
          key={`${part}-${index}`}
          style={[style, { color: normalColor }]}
          variant={variant}
        >
          {part}
        </StyledText>
      );
    });
  };

  return (
    <StyledText numberOfLines={numberOfLines} style={style}>
      {getHighlightedText()}
    </StyledText>
  );
};

export default HighlightedText;
