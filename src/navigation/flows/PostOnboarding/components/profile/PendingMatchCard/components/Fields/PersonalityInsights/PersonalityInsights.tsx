import { Dimensions, Platform, Pressable, View, ViewStyle } from 'react-native';
import { Show, StyledText } from '@components';
import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import { useCallback, useRef, useState } from 'react';
import ComplimentSection from '../../ComplimentSection';
import { FlatList } from 'react-native-gesture-handler';
import type { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import { MyPersonalityInsightCard } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { AnalyticsManager, EventEnum } from '@managers';

const itemWidth = calculateItemWitdh(20, 6, Dimensions.get('screen').width);
const PersonalityInsightsField = ({
  data,
  variant,
  matchType,
  likeSectionButton,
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
  const showComplimentSection = variant == 'green' && matchType === 'pending';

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

  const onPressItem = useCallback((item: number, index: number) => {
    console.log(item, index);
  }, []);

  const renderItem = ({ item, index }) => {
    return (
      <View>
        <Pressable
          key={item.externalId}
          style={styles.tileWrapper}
          onPress={() => onPressItem(item, index)}
        >
          <View
            style={[
              styles.tile,
              {
                width: itemWidth,
              },
            ]}
          >
            <MyPersonalityInsightCard insight={item} />
            <Show when={!!likeSectionButton}>
              <View style={styles.likeThumbIconWrap}>
                {likeSectionButton?.(item.id)}
              </View>
            </Show>
          </View>
        </Pressable>
      </View>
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

  return (
    <View style={{ gap: 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          !showComplimentSection ? bottomBorderStyles : null,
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
      <Show when={showComplimentSection}>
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
