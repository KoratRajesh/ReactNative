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
}: Props) => {
  const getHighlightedText = () => {
    const regex = new RegExp(`(${coloredWords.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part) =>
      coloredWords.includes(part) ? (
        <StyledText
          key={part}
          style={[style, { color, backgroundColor }]}
          variant={colorVariant}
        >
          {part}
        </StyledText>
      ) : (
        <StyledText
          key={part}
          style={[style, { color: normalColor }]}
          variant={variant}
        >
          {part}
        </StyledText>
      )
    );
  };

  return <StyledText style={style}>{getHighlightedText()}</StyledText>;
};

export default HighlightedText;
