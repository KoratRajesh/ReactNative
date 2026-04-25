import { Platform, Pressable, View, ViewStyle } from 'react-native';
import { Show, StyledText } from '@components';
import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import { useCallback, useMemo, useRef, useState } from 'react';
import ComplimentSection from '../../ComplimentSection';
import { FlatList } from 'react-native-gesture-handler';
import type { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import { MyPersonalityInsightCard } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { AnalyticsManager, EventEnum } from '@managers';
import { ReplyButtonView } from '../..';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';

const itemWidth = calculateItemWitdh(20, 6);
const PersonalityInsightsField = ({
  data,
  variant,
  matchType,
  likeSectionButton,
  onTapPreview,
  isPokeProfile,
  showReplyButton = false,
}: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  const bottomBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  };
  const showComplimentSection =
    variant == 'green' && matchType === 'pending' && !isPokeProfile;

  const [currentIndex, setCurrentIndex] = useState(0);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const renderItem = ({ item, index }) => {
    return (
      <Pressable
        style={[
          styles.tile,
          {
            width: itemWidth,
          },
        ]}
        onPress={() => {
          if (onTapPreview) onTapPreview(index);
        }}
      >
        <MyPersonalityInsightCard insight={item} />
        <Show when={!!likeSectionButton}>
          <View style={styles.likeThumbIconWrap}>
            {likeSectionButton?.(item.id)}
          </View>
        </Show>
      </Pressable>
    );
  };

  const onPressCompliment = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Add compliments',
      properties: {
        section: 'My personality',
      },
    });
  };

  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    if (!data?.length) return undefined;
    const insight = data[currentIndex];
    return {
      complimentedOnAsset: {
        id: insight.id,
      },
      section: 'USER_MEME_INSIGHTS',
      meta: {
        userMemeInsights: {
          gradient: insight.gradient,
          graphic: insight.graphic,
          highlightWords: insight.highlightWords,
          id: insight.id,
          insightText: insight.insightText,
          pattern: insight.pattern,
          isMothersDayInsight: insight.isMothersDayInsight,
          source: insight.source,
        },
      },
    };
  }, [currentIndex, data]);

  return (
    <View style={{ gap: showReplyButton ? 0 : 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          !(showComplimentSection || showReplyButton)
            ? bottomBorderStyles
            : null,
        ]}
      >
        <StyledText style={styles.title} variant="h4">
          My personality
        </StyledText>
        <FlatList
          disableIntervalMomentum
          horizontal
          pagingEnabled
          bounces={false}
          contentContainerStyle={styles.contentContainerStyle}
          data={data}
          decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
          renderItem={renderItem}
          scrollEnabled={data.length > 1}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={itemWidth + gutter}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
        />
      </View>
      <Show
        when={showComplimentSection}
        fallback={
          <Show when={showReplyButton}>
            <ReplyButtonView
              borderRadius={16}
              meta={metaData}
              section="USER_MEME_INSIGHTS"
              variant={variant}
              onPress={onPressCompliment}
            />
          </Show>
        }
      >
        <ComplimentSection
          borderRadius={16}
          meta={{ index: currentIndex }}
          section="USER_MEME_INSIGHTS"
          variant={variant}
          onPress={onPressCompliment}
        />
      </Show>
    </View>
  );
};

export default PersonalityInsightsField;
