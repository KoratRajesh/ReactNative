import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import styles from './styles';
import type { Props } from './types';

import { Show, StyledText } from '@components';
import { colors } from '@foundation';

const ComplimentCard = ({ compliment, contentOpacity }: Props) => {
  const imageStyles = {
    aspectRatio:
      compliment.section === 'ARTISTS' || compliment.section === 'WATCHLIST'
        ? 2 / 3
        : 1,
  };

  const opacityStyles = useAnimatedStyle(() => {
    return { opacity: contentOpacity.value };
  }, []);

  return (
    <Animated.View style={[styles.wrapper, opacityStyles]}>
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
        </StyledText>
      </View>
    </Animated.View>
  );
};

export default ComplimentCard;
