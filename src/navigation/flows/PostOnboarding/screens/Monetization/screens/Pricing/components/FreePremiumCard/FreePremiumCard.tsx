import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const uri = '@images/user-profile/PremiumCrown.webp';

const FreePremiumCard = ({ highlightedText, text }: Props) => {
  const words = text.split(' ');
  const wordsToHighlight = (highlightedText ?? '').split(' ');

  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require(uri)}
        style={styles.image}
      />
      <View style={{ flexDirection: 'row', flex: 1, flexWrap: 'wrap' }}>
        {words.map((word) => (
          <StyledText
            key={word}
            variant={wordsToHighlight.includes(word) ? 'b2-b' : 'b2-m'}
            style={{
              color: wordsToHighlight.includes(word)
                ? colors.primary.yaleBlue
                : colors.typography.onyx,
            }}
          >
            {word + ' '}
          </StyledText>
        ))}
      </View>
      <ArrowIcon color={colors.primary.yaleBlue} />
    </View>
  );
};

export default FreePremiumCard;
