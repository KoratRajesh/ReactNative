import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import styles from './styles';
import type { Props } from './types';

import { Show, StyledText } from '@components';
import { colors } from '@foundation';
import PICompliment from '../PICompliment';

const extractFirstEmoji = (text: string | undefined): string => {
  if (!text) return '✍🏻';
  const emojiRegex = /^(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)/u;
  const match = text.match(emojiRegex);
  return match ? match[0] : '✍🏻';
};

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
        <Show
          when={
            compliment.section !== 'PROMPTS' &&
            compliment.section !== 'USER_MEME_INSIGHTS'
          }
        >
          {compliment.section === 'USER_INTERESTS' ? (
            <View style={styles.interestIconWrap}>
              <StyledText variant="b1-m">
                {extractFirstEmoji(
                  compliment?.meta?.userInterests?.interests?.[0]?.displayName
                )}
              </StyledText>
            </View>
          ) : (
            <FastImage
              source={{ uri: compliment.complimentedOnAsset.url }}
              style={[styles.image, imageStyles]}
            />
          )}
        </Show>
        <Show when={compliment.section === 'USER_MEME_INSIGHTS'}>
          <View style={{ height: 44, width: 44 }}>
            <PICompliment
              gradient={compliment.meta?.userMemeInsights?.gradient}
              graphic={compliment.meta?.userMemeInsights?.graphic}
              highlightWords={compliment.meta?.userMemeInsights?.highlightWords}
              insightText={compliment.meta?.userMemeInsights?.insightText}
              pattern={compliment.meta?.userMemeInsights?.pattern}
              source={compliment.meta?.userMemeInsights?.source}
              isMothersDayInsight={
                compliment.meta?.userMemeInsights?.isMothersDayInsight
              }
            />
          </View>
        </Show>
        <StyledText style={styles.complimentText} variant="b1-m">
          {compliment.message}
        </StyledText>
      </View>
    </Animated.View>
  );
};

export default ComplimentCard;
