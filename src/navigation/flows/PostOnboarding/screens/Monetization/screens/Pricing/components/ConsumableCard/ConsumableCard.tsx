import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';
import type { Props } from './types';

const cardData = {
  COMPLIMENT: {
    title: 'Stand out with a compliment',
    metaText: 'Send them a thoughtful message, even before you match :)',
    source: require('@images/user-profile/ThunderCircle.webp'),
  },
  SUPERLIKE: {
    title: 'Be the top of their likes',
    metaText: 'Really like someone? Use Supervibe to catch their eye',
    source: require('@images/user-profile/SuperlikeCircle.webp'),
  },
  TWO_X_MEMES: {
    title: 'Swipe 2x memes from today',
    metaText:
      'Swipe double the memes everyday till midnight 12AM ⏰ and see more profiles',
    source: require('@images/user-profile/2xMeme.webp'),
  },
};

const labelMapping = {
  COMPLIMENT: 'Compliments',
  SUPERLIKE: 'Superlikes',
  TWO_X_MEMES: '2x Memes',
};
const ConsumableCard = ({ groupType, isFree }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage source={cardData[groupType].source} style={styles.image} />
      <View style={styles.textView}>
        <StyledText style={styles.text} variant="h3">
          {isFree
            ? `Get FREE ${labelMapping[groupType]}`
            : cardData[groupType]?.title ?? ''}
        </StyledText>
        <StyledText
          style={[styles.text, { color: colors.onyxBlue }]}
          variant="b1-m"
        >
          {cardData[groupType].metaText}
        </StyledText>
      </View>
    </View>
  );
};

export default ConsumableCard;
