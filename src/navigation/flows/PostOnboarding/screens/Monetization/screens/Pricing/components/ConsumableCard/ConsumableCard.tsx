import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import { Image } from 'expo-image';
import { colors } from '@foundation';
import type { Props } from './types';
const cardData = {
  COMPLIMENT: {
    title: 'Break the ice with Compliments',
    metaText: 'Tell them why you like them before you match',
    source: require('@images/user-profile/ThunderCircle.webp'),
  },
  SUPERLIKE: {
    title: 'Superlike ‘em to Stand out!',
    metaText: 'Really like someone? Use Superlike to let them know :)',
    source: require('@images/user-profile/SuperlikeCircle.webp'),
  },
  '2X_MEMES': {
    title: 'Get 2x Memes Daily',
    metaText:
      'Swipe 2x memes everyday till midnight 12AM ⏰ and see more #profilerecs',
    source: require('@images/user-profile/2xMeme.webp'),
  },
};
const ConsumableCard = ({ groupType }: Props) => {
  return (
    <View
      style={styles.wrapper}
      onLayout={(e) => console.log(e.nativeEvent.layout.height)}
    >
      <Image source={cardData[groupType].source} style={styles.image} />
      <View style={styles.textView}>
        <StyledText style={styles.text} variant="h3">
          {cardData[groupType].title}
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
