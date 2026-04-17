import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { View } from 'react-native';
import styles from './styles';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Props } from './types';
import { InsiteLimitSheet } from '../../components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CardRender } from './components';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import { debounce } from '@utils';
import { Positions } from '@components/shared/SortableList/config';
import { AnalyticsManager, EventEnum } from '@managers';

const AllPersonalityInsightsCards = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { mutateAsync: reorderInsights } = useInsightAddtToProfileMutation({});
  const [isRearranging, setIsRearranging] = useState(false);

  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  const { data: notReactedData } = usePaginatedMemeInsightsQuery({
    insights_type: 'NOT_REACTED',
    enabled: true,
  });
  const { data: relatableData } = usePaginatedMemeInsightsQuery({
    insights_type: 'RELATABLE',
    enabled: true,
  });
  const allRelatable = useMemo(
    () =>
      relatableData?.pages?.flatMap((page) => page.insights.relatable) ?? [],
    [relatableData]
  );
  const allNotReacted = useMemo(
    () =>
      notReactedData?.pages?.flatMap((page) => page.insights.notReacted) ?? [],
    [notReactedData]
  );
  const filteredPending = allNotReacted.filter(
    (item) => item.status !== 'NOT_RELATABLE'
  );
  const isShowAddButton =
    allRelatable.length > myInsights.length || filteredPending.length > 0;
  const wrapperStyle = {
    paddingBottom: 0,
    paddingTop: Math.max(top, dimensions[12]),
  };
  const insiteLimitSheetRef = useRef<BottomSheetRef>(null);

  const navigateToPreviousScreen = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // insiteLimitSheetRef.current?.present();
    navigation.goBack();
  };
  const onShuffleInsights = useCallback(
    async (newPositions: Positions) => {
      setIsRearranging(true);
      const positionMap: { [id: number]: number } = {};
      // Build a map of insight IDs to new positions
      for (const key in newPositions) {
        if (key.startsWith('placeholder')) continue; // Skip placeholder if not needed
        const id = parseInt(key.split('-')[0], 10);
        positionMap[id] = newPositions[key];
      }
      // Reorder the insightsData array
      const reorderedData = [...myInsights]
        .filter((item) => positionMap[item.id] !== undefined)
        .sort((a, b) => positionMap[a.id] - positionMap[b.id]);
      try {
        await reorderInsights({ myInsights: reorderedData });
      } catch (err) {
        console.error('Reorder failed', err);
      } finally {
        setIsRearranging(false);
      }
    },
    [myInsights, reorderInsights]
  );

  const debouncedShuffle = debounce(
    'rearrange-meme-insights',
    onShuffleInsights,
    500
  );

  const onTapAddInsights = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Add My personality inside',
    });
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
      params: { section: 'Visible on profile', source: 'Edit Profile' },
    });
  };

  const onTapRemoveInsite = (insightId: number) => {
    const filteredInsights = myInsights.filter(
      (insight) => insight.id !== insightId
    );
    reorderInsights({ myInsights: filteredInsights });
  };

  useEffect(() => {
    if (route.params?.openLimitModal) {
      insiteLimitSheetRef.current?.present();
    }
  }, [route.params?.openLimitModal]);

  return (
    <ScreenFrame screenName="Edit profile screen">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <View style={styles.titleWrapper}>
            <TopNavIconButton
              icon={<BackWithShaftIcon size={dimensions[5]} />}
              hitSlop={{
                top: dimensions[2],
                bottom: dimensions[2],
                left: dimensions[2],
                right: dimensions[2],
              }}
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">My personality</OutlinedText>
          </View>
        </View>
        <View style={styles.innerWrapper}>
          <StyledText style={styles.subtitleWrap}>
            Hold and drag to reorder your insights
          </StyledText>
          <CardRender
            insights={myInsights}
            isLoading={isRearranging}
            showAddCard={isShowAddButton}
            onShuffleInsights={debouncedShuffle}
            onTapAddInsights={onTapAddInsights}
            onTapRemoveInsite={onTapRemoveInsite}
          />
        </View>
      </View>
      <BottomSheet ref={insiteLimitSheetRef}>
        <InsiteLimitSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default AllPersonalityInsightsCards;
