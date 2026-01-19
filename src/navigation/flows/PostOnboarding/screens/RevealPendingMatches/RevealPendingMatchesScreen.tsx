import type { MatchProfile } from '@api/v3/matches/types';
import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useRevealPendingMatchesPaginated,
  useViewProfileMutation,
} from '@hooks';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { EventEnum } from '@managers';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MatchItem } from '../Home/screens/SchmoozedYouMatches/components';
import type { Props } from './types';
import { useFocusEffect } from '@react-navigation/native';

const NUM_COLS = 2;

const RevealPendingMatchesScreen = ({ navigation }: Props) => {
  const {
    data: revealPendingMatchesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useRevealPendingMatchesPaginated({});
  const { mutate: viewProfile } = useViewProfileMutation({});
  const profiles = useMemo(
    () =>
      revealPendingMatchesData?.pages.flatMap((page) => page.pendingMatches) ||
      [],
    [revealPendingMatchesData?.pages]
  );
  const { logEvent } = useGlobalAiSearchEvents();

  const viewedUserIds = useRef(new Set<number>());

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 50,
  }).current;
  useFocusEffect(
    useCallback(() => {
      setTimeout(() => {
        refetch();
      }, 2000);
    }, [refetch])
  );
  const onViewableItemsChanged = useCallback(
    ({
      viewableItems,
    }: {
      viewableItems: Array<{ item: MatchProfile; index: number | null }>;
    }) => {
      const newUserIds = viewableItems
        .filter(
          ({ item }) =>
            item && !viewedUserIds.current.has(item.otherUserProfile.userId)
        )
        .map(({ item }) => item.otherUserProfile.userId);

      if (newUserIds.length > 0) {
        newUserIds.forEach((userId) => viewedUserIds.current.add(userId));

        viewProfile({
          payload: {
            other_user_ids: newUserIds,
            flow_name: 'U1_AIS_PENDING_FULL_VIEW',
          },
        });
      }
    },
    [viewProfile]
  );
  const screenAppearedEventsSent = useRef(false);
  useEffect(() => {
    if (!screenAppearedEventsSent.current) {
      logEvent(EventEnum.UnreactedRevealedProfiles, 'Appeared', {});
      screenAppearedEventsSent.current = true;
    }
  }, [logEvent]);
  const renderItem = useCallback(
    ({ item, index }: { item: MatchProfile; index: number }) => {
      return (
        <Pressable
          onPress={() => {
            navigation.navigate('MatchSuggestion', {
              type: 'pending',
              parent: 'meme-swipe',
              animation: 'slide_from_bottom',
              globalSearchSelectedProfile: item,
              screenType: 'U1_AI_SEARCH_PENDING',
            });
            logEvent(EventEnum.UnreactedRevealedProfiles, 'Clicked', {});
          }}
        >
          <MatchItem
            flattenedIndex={index}
            isLocked={false}
            isRecentMatch={false}
            item={item}
            rowIndex={Math.floor(index / NUM_COLS)}
            shouldAnimate={false}
          />
        </Pressable>
      );
    },
    [logEvent, navigation]
  );
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScreenFrame>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background.white,
          paddingTop: top,
          paddingBottom: bottom,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: dimensions[4],
            paddingBottom: 0,
          }}
        >
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigation.goBack}
          />
          <OutlinedText style={{ marginLeft: dimensions[4] }} variant="h3">
            Revealed profiles
          </OutlinedText>
        </View>
        <FlatList
          data={profiles}
          keyExtractor={(item) => item.otherUserProfile.userId.toString()}
          numColumns={NUM_COLS}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          viewabilityConfig={viewabilityConfig}
          contentContainerStyle={{
            paddingTop: dimensions[3],
          }}
          onEndReachedThreshold={0.5}
          onViewableItemsChanged={onViewableItemsChanged}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
        />
      </View>
    </ScreenFrame>
  );
};

export default RevealPendingMatchesScreen;
