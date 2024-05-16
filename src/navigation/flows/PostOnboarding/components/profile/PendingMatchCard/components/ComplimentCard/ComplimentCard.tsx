import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { Show, StyledText } from '@components';
import type { Props } from './types';
import { colors } from '@foundation';
const sectionMap = {
  POV_MEMES: 'compatible meme',
  PHOTO_DUMP: 'photo',
  PROMPTS: 'prompt',
  WATCHLIST: 'binge list',
  ARTISTS: 'Playlist',
  UGC_MEMES: 'meme',
};

const ComplimentCard = ({ compliment }: Props) => {
  const imageStyles = {
    aspectRatio:
      compliment.section === 'ARTISTS' || compliment.section === 'WATCHLIST'
        ? 2 / 3
        : 1,
  };
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/schmoozed-you-matches-screen/iceBreaker.webp')}
        style={styles.iceBreaker}
      />
      <StyledText style={styles.title} variant="h4">
        They complimented your {sectionMap[compliment.section]}
      </StyledText>
      <Show when={compliment.section === 'PROMPTS'}>
        <View
          style={{
            flexDirection: 'row',
            gap: 4,
            alignItems: 'center',
            paddingRight: 16,
          }}
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/common/quoteBlue.webp')}
            style={{ height: 10, width: 16, transform: [{ scaleX: -1 }] }}
          />
          <StyledText
            ellipsizeMode="tail"
            numberOfLines={1}
            style={{ color: colors._newColors.primary.yaleBlue }}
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
        </StyledText>
      </View>
    </View>
  );
};

export default ComplimentCard;
