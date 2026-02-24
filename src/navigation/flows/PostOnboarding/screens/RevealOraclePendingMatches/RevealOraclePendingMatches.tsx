import type { MatchProfile } from '@api/v3/matches/types';
import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import { useOracleRevealPendingMatchesPaginated } from '@hooks';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MatchItem } from '../Home/screens/SchmoozedYouMatches/components';
import type { Props } from './types';
import { useFocusEffect } from '@react-navigation/native';
import { EventEnum } from '@managers';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';

const NUM_COLS = 2;

const RevealOraclePendingMatches = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();

  const {
    data: revealPendingMatchesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isFetched,
    isFetching,
  } = useOracleRevealPendingMatchesPaginated({});
  const profiles = useMemo(
    () =>
      revealPendingMatchesData?.pages.flatMap((page) => page.pendingMatches) ||
      [],
    [revealPendingMatchesData?.pages]
  );

  useEffect(() => {
    if (isFetched && !isFetching && profiles.length === 0) {
      navigation.goBack();
    }
  }, [isFetched, isFetching, navigation, profiles.length]);
  const { logEvent } = useGlobalAiSearchEvents();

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

  const screenAppearedEventsSent = useRef(false);
  useEffect(() => {
    if (!screenAppearedEventsSent.current) {
      logEvent(EventEnum.UnreactedRevealedProfiles, 'Appeared');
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
              screenType: 'U1_ORACLE_CURATED_PENDING',
            });
            logEvent(EventEnum.UnreactedRevealedProfiles, 'Clicked');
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
    [navigation, logEvent]
  );

  return (
    <ScreenFrame>
      <View
        style={[
          styles.container,
          { paddingTop: Math.max(top, dimensions[12]) },
        ]}
      >
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigation.goBack}
          />
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Revealed profiles
          </OutlinedText>
        </View>
        <FlatList
          contentContainerStyle={styles.flatListContent}
          data={profiles}
          keyExtractor={(item) => item.otherUserProfile.userId.toString()}
          numColumns={NUM_COLS}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          viewabilityConfig={viewabilityConfig}
          onEndReachedThreshold={0.5}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flatListContent: {
    paddingTop: dimensions[3],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
    width: '100%',
  },
});

export default RevealOraclePendingMatches;
