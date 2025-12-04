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
import { useNavigation, useRoute } from '@react-navigation/native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SearchHistoryScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { onSearchWithHistory, onDeleteHistory } =
    (route.params as {
      onSearchWithHistory?: (history: string) => void;
      onDeleteHistory?: (history: string) => void;
    }) || {};
  const { top } = useSafeAreaInsets();
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    return (
      JSON.parse(
        primitiveStorage.getString(MetaInfoStorageKeys.AISearchHistory) || '[]'
      ) || []
    );
  });

  useEffect(() => {
    // Refresh history when screen comes into focus
    const unsubscribe = navigation.addListener('focus', () => {
      const history =
        JSON.parse(
          primitiveStorage.getString(MetaInfoStorageKeys.AISearchHistory) ||
            '[]'
        ) || [];
      setSearchHistory(history);
    });

    return unsubscribe;
  }, [navigation]);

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

        {searchHistory.length > 0 && (
          <View
            style={{
              backgroundColor: colors.background.white,
              borderRadius: borderRadii.lg,
              padding: dimensions[4],
            }}
          >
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
                          setSearchHistory(updatedHistory.slice(0, 10));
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
          </View>
        )}
      </ScrollView>
    </ScreenFrame>
  );
};

export default SearchHistoryScreen;
