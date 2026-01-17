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
import { FlatList, Pressable, ScrollView, View } from 'react-native';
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
    console.log(
      '>>reached',
      source !== 'SCHMOOZED_YOU',
      hasNextPage,
      !isFetching,
      !isFetchingNextPage
    );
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
        style={{
          paddingTop: Math.max(top, dimensions[12]),
          flexDirection: 'row',
          alignItems: 'center',
          padding: dimensions[4],
        }}
      >
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          size="md"
          hitSlop={{
            top: dimensions[2],
            bottom: dimensions[2],
            left: dimensions[2],
            right: dimensions[2],
          }}
          onPress={navigation.goBack}
        />
        <View style={{ width: dimensions[2] }} />
        <OutlinedText variant="h2-pro">Search History</OutlinedText>
      </View>
      <ScrollView
        contentContainerStyle={{ gap: dimensions[4], padding: dimensions[4] }}
      >
        {source !== 'GLOBAL' && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: dimensions[2],
              backgroundColor: colors.greenShades.gShadesGreen_10,
              borderRadius: borderRadii.md,
              padding: dimensions[4],
            }}
          >
            <BellIcon color={colors.primary.blueShadesBlue_1} />
            <StyledText
              style={{ color: colors.primary.blueShadesBlue_1, flexShrink: 1 }}
              variant="b1-m"
            >
              we will notify once we find someone who fits your criteria
            </StyledText>
          </View>
        )}

        {searchHistory.length > 0 && (
          <View
            style={{
              backgroundColor: colors.background.white,
              borderRadius: borderRadii.lg,
              padding: dimensions[4],
            }}
          >
            {source === 'SCHMOOZED_YOU' ? (
              <ScrollView>
                {searchHistory.map((history, index) => {
                  return (
                    <View
                      key={history}
                      style={{
                        padding: dimensions[4],
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottomWidth:
                          index === searchHistory.length - 1 ? 0 : 1,
                        borderBottomColor: colors.divider.dividerWhiteDiv,
                      }}
                    >
                      <StyledText
                        numberOfLines={2}
                        style={{ flexShrink: 1 }}
                        variant="b1-m"
                      >
                        {history}
                      </StyledText>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          marginLeft: dimensions[4],
                        }}
                      >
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
                        <View
                          style={{
                            width: 1,
                            marginHorizontal: dimensions[4],
                            height: dimensions[4],
                            backgroundColor: colors.divider.dividerWhiteDiv,
                          }}
                        />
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
                    style={{
                      paddingTop: index == 0 ? 0 : dimensions[2],
                      padding: dimensions[2],
                      paddingBottom:
                        index !== apiSearchHistory.length - 1
                          ? dimensions[4]
                          : 0,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderBottomWidth:
                        index === apiSearchHistory.length - 1 ? 0 : 1,
                      borderBottomColor: colors.divider.dividerWhiteDiv,
                    }}
                  >
                    <StyledText
                      numberOfLines={2}
                      style={{ flexShrink: 1 }}
                      variant="b1-m"
                    >
                      {item.query}
                    </StyledText>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginLeft: dimensions[4],
                      }}
                    >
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
                      <View
                        style={{
                          width: 1,
                          marginHorizontal: dimensions[4],
                          height: dimensions[4],
                          backgroundColor: colors.divider.dividerWhiteDiv,
                        }}
                      />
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

export default SearchHistoryScreen;
