import {
  BackWithShaftIcon,
  BellIcon,
  DeleteIcon,
  OutlinedText,
  ScreenFrame,
  SearchIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useGlobalAISearchHistory } from '@hooks';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SearchHistoryScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();

  const { source, onSearchWithHistory, onDeleteHistory } =
    (route.params as {
      source?: 'SCHMOOZED_YOU' | 'GLOBAL';
      onSearchWithHistory?: (history: string) => void;
      onDeleteHistory?: (history: string) => void;
    }) || {};

  const { top } = useSafeAreaInsets();

  const {
    data: searchHistoryData,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    deleteSearchHistory,
  } = useGlobalAISearchHistory({
    enabled: source !== 'SCHMOOZED_YOU',
    limit: 50,
  });

  const [localSearchHistory, setLocalSearchHistory] = useState<string[]>(() => {
    if (source === 'SCHMOOZED_YOU') {
      return (
        JSON.parse(
          primitiveStorage.getString(MetaInfoStorageKeys.AISearchHistory) ||
            '[]'
        ) || []
      );
    }
    return [];
  });

  // Flatten the paginated data
  const apiSearchHistory = useMemo(
    () => searchHistoryData?.pages.flatMap((page) => page.searchHistory) || [],
    [searchHistoryData?.pages]
  );

  const searchHistory =
    source === 'SCHMOOZED_YOU'
      ? localSearchHistory
      : apiSearchHistory.map((item) => item.query);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (source === 'SCHMOOZED_YOU') {
        const history =
          JSON.parse(
            primitiveStorage.getString(MetaInfoStorageKeys.AISearchHistory) ||
              '[]'
          ) || [];
        setLocalSearchHistory(history);
      } else {
        refetch();
      }
    });

    return unsubscribe;
  }, [navigation, source, refetch]);

  const handleLoadMore = () => {
    if (
      source !== 'SCHMOOZED_YOU' &&
      hasNextPage &&
      !isFetching &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  };

  const handleDelete = async (item: { id: string; query: string }) => {
    if (source !== 'SCHMOOZED_YOU') {
      await deleteSearchHistory(item.id);
      onDeleteHistory?.(item.query);
    }
  };

  return (
    <ScreenFrame>
      <View
        style={[styles.header, { paddingTop: Math.max(top, dimensions[12]) }]}
      >
        <TopNavIconButton
          hitSlop={styles.hitSlop}
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          size="md"
          onPress={navigation.goBack}
        />
        <View style={styles.spacer} />
        <OutlinedText variant="h2-pro">Search History</OutlinedText>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {source !== 'GLOBAL' && (
          <View style={styles.notificationCard}>
            <BellIcon color={colors.primary.blueShadesBlue_1} />
            <StyledText style={styles.notificationText} variant="b1-m">
              we will notify once we find someone who fits your criteria
            </StyledText>
          </View>
        )}

        {searchHistory.length > 0 && (
          <View style={styles.historyContainer}>
            {source === 'SCHMOOZED_YOU' ? (
              <ScrollView>
                {searchHistory.map((history, index) => {
                  return (
                    <View
                      key={history}
                      style={[
                        styles.historyItem,
                        index === searchHistory.length - 1 &&
                          styles.historyItemLast,
                      ]}
                    >
                      <StyledText
                        numberOfLines={2}
                        style={styles.historyText}
                        variant="b1-m"
                      >
                        {history}
                      </StyledText>
                      <View style={styles.actionsContainer}>
                        <Pressable
                          hitSlop={16}
                          onPress={() => {
                            onSearchWithHistory?.(history);
                            navigation.goBack();
                          }}
                        >
                          <SearchIcon
                            color={colors.primary.yaleBlue}
                            size={dimensions[4]}
                          />
                        </Pressable>
                        <View style={styles.divider} />
                        <Pressable
                          hitSlop={16}
                          onPress={() => {
                            const updatedHistory = searchHistory.filter(
                              (term: string) => term !== history
                            );
                            primitiveStorage.set(
                              MetaInfoStorageKeys.AISearchHistory,
                              JSON.stringify(updatedHistory.slice(0, 10))
                            );
                            setLocalSearchHistory(updatedHistory.slice(0, 10));
                            onDeleteHistory?.(history);
                          }}
                        >
                          <DeleteIcon
                            color={colors.semantics.cinnamonRed}
                            size={dimensions[4]}
                            strokeWidth={2.4}
                          />
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            ) : (
              <FlatList
                data={apiSearchHistory}
                keyExtractor={(item) => item.id}
                renderItem={({ item, index }) => (
                  <View
                    style={[
                      styles.flatListItem,
                      index === 0 && styles.flatListItemFirst,
                      index !== apiSearchHistory.length - 1 &&
                        styles.flatListItemWithBottom,
                      index === apiSearchHistory.length - 1 &&
                        styles.flatListItemLast,
                    ]}
                  >
                    <StyledText
                      numberOfLines={2}
                      style={styles.historyText}
                      variant="b1-m"
                    >
                      {item.query}
                    </StyledText>
                    <View style={styles.actionsContainer}>
                      <Pressable
                        hitSlop={16}
                        onPress={() => {
                          onSearchWithHistory?.(item.query);
                          navigation.goBack();
                        }}
                      >
                        <SearchIcon
                          color={colors.primary.yaleBlue}
                          size={dimensions[4]}
                        />
                      </Pressable>
                      <View style={styles.divider} />
                      <Pressable
                        hitSlop={16}
                        onPress={() => {
                          handleDelete(item);
                        }}
                      >
                        <DeleteIcon
                          color={colors.semantics.cinnamonRed}
                          size={dimensions[4]}
                          strokeWidth={2.4}
                        />
                      </Pressable>
                    </View>
                  </View>
                )}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
              />
            )}
          </View>
        )}
      </ScrollView>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  actionsContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: dimensions[4],
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: dimensions[4],
    marginHorizontal: dimensions[4],
    width: 1,
  },
  flatListItem: {
    alignItems: 'center',
    borderBottomColor: colors.divider.dividerWhiteDiv,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: dimensions[2],
  },
  flatListItemFirst: {
    paddingTop: 0,
  },
  flatListItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  flatListItemWithBottom: {
    paddingBottom: dimensions[4],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    padding: dimensions[4],
  },
  historyContainer: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.lg,
    padding: dimensions[4],
  },
  historyItem: {
    alignItems: 'center',
    borderBottomColor: colors.divider.dividerWhiteDiv,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: dimensions[4],
  },
  historyItemLast: {
    borderBottomWidth: 0,
  },
  historyText: {
    flexShrink: 1,
  },
  hitSlop: {
    bottom: dimensions[2],
    left: dimensions[2],
    right: dimensions[2],
    top: dimensions[2],
  },
  notificationCard: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[4],
  },
  notificationText: {
    color: colors.primary.blueShadesBlue_1,
    flexShrink: 1,
  },
  scrollContent: {
    gap: dimensions[4],
    padding: dimensions[4],
  },
  spacer: {
    width: dimensions[2],
  },
});

export default SearchHistoryScreen;
