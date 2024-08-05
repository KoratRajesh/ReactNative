import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const uri = '@images/user-profile/PremiumCrown.webp';

const FreePremiumCard = ({ text }: Props) => {
  const words = text.split(' ');
  const i = words.indexOf('FREE');
  const indexToHighlight = [i - 1, i, i + 1];

  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require(uri)}
        style={styles.image}
      />
      <View style={{ flexDirection: 'row', flex: 1, flexWrap: 'wrap' }}>
        {words.map((word, index) => (
          <StyledText
            key={word}
            variant={indexToHighlight.includes(index) ? 'b2-b' : 'b2-m'}
            style={{
              color: indexToHighlight.includes(index)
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
