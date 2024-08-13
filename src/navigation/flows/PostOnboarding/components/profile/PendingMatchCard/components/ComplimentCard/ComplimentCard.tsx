import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { Show, StyledText } from '@components';
import type { Props } from './types';
import { colors } from '@foundation';

const ComplimentCard = ({ compliment }: Props) => {
  const imageStyles = {
    aspectRatio:
      compliment.section === 'ARTISTS' || compliment.section === 'WATCHLIST'
        ? 2 / 3
        : 1,
  };
  return (
    <View style={styles.wrapper}>
      <Show when={compliment.section === 'PROMPTS'}>
        <View style={styles.promptWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/quoteBlue.webp')}
            style={{ height: 10, width: 16, transform: [{ scaleX: -1 }] }}
          />
          <StyledText
            ellipsizeMode="tail"
            numberOfLines={1}
            style={{ color: colors.primary.yaleBlue }}
            variant="b1-m"
          >
            {compliment.complimentedOnAsset.meta?.bio}
          </StyledText>
        </View>
      </Show>

      <View style={styles.innerWrapper}>
        <Show when={compliment.section !== 'PROMPTS'}>
          <FastImage
            source={{ uri: compliment.complimentedOnAsset.url }}
            style={[styles.image, imageStyles]}
          />
        </Show>
        <StyledText style={styles.complimentText} variant="b1-m">
          {compliment.message}
          {/* Your profile photo is so fabulous that it should come with a warning label️bviubeviub vb;epubc ibiocube u Your profile photo is so fabulous that it should come with a warning label */}
        </StyledText>
      </View>
    </View>
  );
};

export default ComplimentCard;
