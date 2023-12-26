import { View } from 'react-native';
import StyledText from '../StyledText';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';

const ColoredText = ({
  text,
  highLightWords,
  highLightColor = colors.tidalGreen,
  normalColor = colors.white,
}: Props) => {
  const words = text.split(' ');
  return (
    <View style={styles.wrapper}>
      {words.map((word, index) => (
        <StyledText
          key={index}
          variant="b2-m"
          style={{
            fontWeight: highLightWords.includes(word) ? 'bold' : 'normal',
            color: highLightWords.includes(word) ? highLightColor : normalColor,
            textAlign: 'center',
          }}
        >
          {word}{' '}
        </StyledText>
      ))}
    </View>
  );
};

export default ColoredText;
