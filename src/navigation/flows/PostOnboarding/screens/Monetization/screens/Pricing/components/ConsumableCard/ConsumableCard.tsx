import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import type { Props } from './types';

const cardData = {
  COMPLIMENT: {
    title: 'Stand out with a compliment',
    metaText: 'Send them a thoughtful message, even before you match :)',
    source: require('@images/user-profile/ThunderCircle.webp'),
  },
  SUPERLIKE: {
    title: 'Be at the top of their likes',
    metaText: 'Really like someone? Use Supervibe to catch their eye',
    source: require('@images/user-profile/SuperlikeCircle.webp'),
  },
  TWO_X_MEMES: {
    title: 'Swipe 2x memes from today',
    metaText: 'Swipe double the memes everyday till 12AM & see more profiles',
    source: require('@images/match-recommendation-screen/two-x-profile.webp'),
  },
  READ_RECEIPT: {
    title: 'Stay up to date',
    metaText: 'Know when your messages have been read with Read Receipts.',
    source: require('@images/common/read-receipt-icon.webp'),
  },
  SHORTCUT_PROFILE: {
    title: 'Stay up to date',
    metaText: 'Know when your messages have been read with Read Receipts.',
    source: require('@images/common/read-receipt-icon.webp'),
  },
};

const ConsumableCard = ({ groupType }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={cardData[groupType].source}
        style={styles.image}
      />
      <View style={styles.textView}>
        <StyledText style={styles.text} variant="h3">
          {cardData[groupType].title}
        </StyledText>
        <StyledText style={[styles.text, { color: colors.typography.onyx }]}>
          {cardData[groupType].metaText}
        </StyledText>
      </View>
    </View>
  );
};

export default ConsumableCard;
