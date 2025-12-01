import { MatchProfile } from '@api/v3/matches/types';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  SearchHistoryIcon,
  SearchIcon,
  Show,
  StyledText,
} from '@components';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  textVariants,
} from '@foundation';
import {
  useSchmoozedYouAISearch,
  useSchmoozedYouMatchesV2,
  useSubmitAiSearchFeedbackMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { PIAccuracyFeedbackSheet } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { default as LottieView } from 'lottie-react-native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  ImageBackground,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import { TextInput } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { KeyboardAdjustableFrame } from '../../../../../ChatMessages/components';
import MatchItem from '../MatchItem';
import NoSearchResultsBottomSheet from '../NoSearchResultsBottomSheet/NoSearchResultsBottomSheet';
const AISearchScreen = ({ navigation }) => {
  const { mutate: feedbackMutation } = useSubmitAiSearchFeedbackMutation({});
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [initialSearchView, setInitialSearchView] = useState(true);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    return (
      JSON.parse(
        primitiveStorage.getString(MetaInfoStorageKeys.AISearchHistory) || '[]'
      ) || []
    );
  });
  const { bottom } = useSafeAreaInsets();
  const renderItem = ({
    item,
    index,
  }: {
    item: MatchProfile;
    index: number;
  }) => {
    return (
      <Pressable
        onPress={() => {
          const action =
            item.matchUserActions.compliments.length > 0
              ? 'Complimented'
              : item.matchUserActions.isSuperliked
              ? 'Supervibed'
              : item.matchUserActions.pokeNote
              ? 'Poked'
              : 'Liked';
          //   const isRecentMatch = checkIfIsRecentMatch(item);
          //   const queryData =
          //     queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
          //       QueryKeyGenerator.SchmoozedYouBucketedMatches()
          //     );
          //   const mixpanelKey = queryData?.filterConfig.filters.find(
          //     (filter) =>
          //       filter.key ===
          //       primitiveStorage.getString(MetaInfoStorageKeys.SYFilter)
          //   )?.mixpanelKey;
          AnalyticsManager.logEvent({
            eventType: EventEnum.MatchesTab,
            eventName: 'Match card',
            properties: {
              index_of_match: index,
              screen: 'SchmoozedYou',
              other_user_id: item.otherUserProfile.userId,
              action,
              //   tag_name: isRecentMatch
              //     ? 'new_match'
              //     : item.otherUserProfile.activityStatus ?? undefined,
              profile_verified: item.otherUserProfile.isProfileVerified,
              premium_interaction: item.matchUserActions.isSuperliked
                ? 'superliked'
                : item.matchUserActions.compliments.length > 0
                ? 'complimented'
                : item.matchUserActions.pokeNote
                ? 'poked'
                : undefined,
              prompt_count: item.otherUserProfile.bioPromptResponses.length,
              photo_count: item.otherUserProfile.userMedia.length,
              profile_completition:
                item.otherUserProfile.profileCompletionPercentage,
              //   filter: mixpanelKey,

              is_poke_profile: item.matchUserActions.pokeNote ? 'yes' : 'no',
              action_on_match: action,
            },
          });

          navigation.navigate('ReactToMatch', {
            item,
            indexOfMatch: index,
          });
        }}
      >
        <MatchItem
          flattenedIndex={0}
          isRecentMatch={false}
          item={item}
          rowIndex={index % 2}
          shouldApplyMargin={false}
        />
      </Pressable>
    );
  };

  const { data } = useSchmoozedYouMatchesV2();

  const noSearchResultsBottomSheetRef = useRef<BottomSheetRef>(null);

  const { data: searchData } = useSchmoozedYouAISearch({
    query: searchTerm,
    enabled: searchTerm.length > 0 && isSearching,
    onError: () => {
      const aiSearchResults = searchData?.sy_matches ?? [];
      if (aiSearchResults?.length === 0) {
        setTimeout(() => {
          noSearchResultsBottomSheetRef.current?.present();
        }, 1000);
      }
      setIsSearching(false);
    },
    onSuccess: (data) => {
      if (data?.sy_matches?.length === 0 || !data?.sy_matches) {
        noSearchResultsBottomSheetRef.current?.present();
      }
      setIsSearching(false);
    },
  });
  const aiSearchResults = searchData?.sy_matches;
  const searchId = searchData?.search_id;
  const feedbackSentRef = useRef<string[]>([]);
  const handleSearch = (text: string) => {
    setSearchTerm(text);
  };

  const handleSubmit = () => {
    primitiveStorage.set(MetaInfoStorageKeys.AISearchTerm, searchTerm);
    setIsSearching(true);
    setInitialSearchView(false);
    // setTimeout(() => {
    //   setIsSearching(false);
    //   setShowSearchbar(false);
    // }, 3000);
    saveSearchHistory(searchTerm);
  };
  const saveSearchHistory = useCallback(
    (searchTerm: string) => {
      const updatedHistory = [
        searchTerm,
        ...searchHistory.filter((term: string) => term !== searchTerm),
      ].slice(0, 10);
      primitiveStorage.set(
        MetaInfoStorageKeys.AISearchHistory,
        JSON.stringify(updatedHistory)
      );
      setSearchHistory(updatedHistory);
    },
    [searchHistory]
  );
  const isSearchHistoryAvailable = useMemo(() => {
    return searchHistory.length > 0;
  }, [searchHistory]);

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
  const renderFooter = useCallback(() => {
    if (feedbackSentRef.current.includes(searchId || '')) {
      return <View style={{ height: dimensions[10] }} />;
    }
    return (
      <StyledText
        variant="h4"
        style={{
          textAlign: 'center',
          color: colors.primary.yaleBlue,
          marginBottom: dimensions[10],
        }}
        onPress={() => {
          piAccuracyFeedbackSheetRef.current?.present();
        }}
      >
        Have feedback?
      </StyledText>
    );
  }, [searchId]);
  const submitCustomFeedback = useCallback(
    (feedback: string) => {
      feedbackSentRef.current.push(searchId || '');
      piAccuracyFeedbackSheetRef.current?.dismiss();
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'AI Search',
        properties: {
          feedback,
        },
      });
      feedbackMutation({
        payload: {
          search_id: searchId || '',
          feedback_text: feedback,
        },
      });
      Toast.show({
        type: 'successToast',
        text1: `Feedback submitted!`,
        text2: 'Thanks for helping us improve',
      });
    },
    [feedbackMutation, searchId]
  );
  console.log('>>inititalSearchView', initialSearchView);
  return (
    <ScreenFrame>
      <ImageBackground
        resizeMode="contain"
        style={{ flex: 1 }}
        source={
          isSearching || !initialSearchView
            ? undefined
            : require('@images/schmoozed-you-matches-screen/ai-search-bg.webp')
        }
      >
        <KeyboardAdjustableFrame style={{ flex: 1 }}>
          <View
            style={{
              flex: 1,
              paddingVertical: dimensions[4],
              marginTop: 40,
              paddingHorizontal: dimensions[4],
              gap: 12,
            }}
          >
            <View style={styles.headerWrapper}>
              <Pressable
                onPress={() => {
                  if (initialSearchView) {
                    navigation.goBack();
                    return;
                  }
                  setIsSearching(false);
                  setSearchTerm('');
                  setTimeout(() => {
                    setInitialSearchView(true);
                  }, 1000);
                }}
              >
                <CrossIcon color={colors.primary.yaleBlue} size={20} />
              </Pressable>

              <View style={styles.headingWrapper}>
                <OutlinedText variant="h3">
                  {initialSearchView ? 'AI Search' : 'Results'}
                </OutlinedText>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: dimensions[4],
                }}
              >
                {isSearchHistoryAvailable ? (
                  <Pressable
                    hitSlop={16}
                    onPress={() => {
                      navigation.navigate('AISchmoozedYouSearchHistory', {
                        onSearchWithHistory: (history: string) => {
                          setSearchTerm(history);
                          EventRegister.emit('open_keyboard');
                        },
                        onDeleteHistory: () => {
                          // History will be refreshed by the focus event listener when navigating back
                        },
                      });
                    }}
                  >
                    <SearchHistoryIcon />
                  </Pressable>
                ) : null}
              </View>
            </View>
            <Show
              when={isSearching}
              fallback={
                <Show
                  fallback={
                    <View
                      style={{
                        flex: 1,
                      }}
                    >
                      <StyledText
                        variant="b-ultra"
                        style={{
                          color: colors.typography.blueDisabled_2,
                          textAlign: 'center',
                          marginTop: dimensions[10],
                        }}
                      >
                        Search all {data?.totalCounts.totalSyMatchesCount}{' '}
                        matches
                      </StyledText>
                    </View>
                  }
                  when={
                    !initialSearchView && (aiSearchResults?.length ?? 0) > 0
                  }
                >
                  <View
                    style={{
                      marginBottom: bottom,
                    }}
                  >
                    <FlatList
                      ListFooterComponent={renderFooter()}
                      data={aiSearchResults}
                      numColumns={2}
                      renderItem={renderItem}
                      showsVerticalScrollIndicator={false}
                      ListHeaderComponent={
                        <StyledText
                          style={{
                            marginLeft: dimensions[3],
                            marginBottom: dimensions[2],
                          }}
                        >
                          Search result for{' '}
                          <StyledText
                            variant="b1-m"
                            style={{
                              color: colors.primary.yaleBlue,
                            }}
                          >
                            &quot;{searchTerm}&quot;
                          </StyledText>
                        </StyledText>
                      }
                      keyExtractor={(item) =>
                        item.otherUserProfile.userId.toString()
                      }
                    />
                  </View>
                </Show>
              }
            >
              <LottieView
                autoPlay
                loop
                source={require('@lottie/common/ai-search-anim.json')}
                style={{
                  position: 'absolute',
                  top: dimensions[10],
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              />
            </Show>
          </View>
          <Show when={initialSearchView}>
            <SearchBar
              searchTerm={searchTerm}
              onChangeText={handleSearch}
              onSubmit={handleSubmit}
            />
          </Show>
        </KeyboardAdjustableFrame>
      </ImageBackground>
      <BottomSheet ref={noSearchResultsBottomSheetRef}>
        <NoSearchResultsBottomSheet searchTerm={searchTerm} />
      </BottomSheet>
      <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          baseButtonLabel="Send feedback"
          isLoading={false}
          placeholder="Help us improve"
          showSubtitle={false}
          title="Share your feedback"
          titleVariant={'h4'}
          onSubmit={submitCustomFeedback}
        />
      </BottomSheet>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  buttonWrapper: {
    alignSelf: 'flex-end',
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    marginBottom: dimensions[2],
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  input: {
    ...textVariants.b1,
    maxHeight: 150,
    textAlignVertical: 'top',
  },
  searchBarWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.thick,
    gap: dimensions[2],
    marginBottom: dimensions[2],
    marginHorizontal: dimensions[2],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
  },
});

export default AISearchScreen;

const SearchBar = React.memo<{
  searchTerm: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
}>(({ searchTerm, onChangeText, onSubmit }) => {
  const inputRef = useRef<TextInput>(null);
  const [inputHeight, setInputHeight] = useState(56);
  useEffect(() => {
    EventRegister.addEventListener('open_keyboard', () => {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 1000);
    });
    return () => {
      EventRegister.removeEventListener('open_keyboard');
    };
  }, []);
  const handleContentSizeChange = useCallback(
    (event: { nativeEvent: { contentSize: { height: number } } }) => {
      const height = event.nativeEvent.contentSize.height;
      if (height !== inputHeight) {
        setInputHeight(Math.max(56, Math.min(height, 150)));
      }
    },
    [inputHeight]
  );
  return (
    <View style={styles.searchBarWrapper}>
      <TextInput
        ref={inputRef}
        autoFocus
        multiline
        numberOfLines={8}
        placeholder="Find a guy with specs"
        placeholderTextColor={colors.typography.tDisabled}
        returnKeyType="search"
        textAlignVertical="top"
        value={searchTerm}
        style={[
          styles.input,
          {
            minHeight: inputHeight,
          },
        ]}
        onChangeText={onChangeText}
        onContentSizeChange={handleContentSizeChange}
        onSubmitEditing={onSubmit}
      />
      <View style={styles.buttonWrapper}>
        <PrimaryButton
          isDisabled={searchTerm.length < 3}
          label="Search"
          size="md"
          icon={
            <SearchIcon
              size={dimensions[3]}
              color={
                searchTerm.length < 3
                  ? colors.typography.blueDisabled
                  : colors.background.white
              }
            />
          }
          onPress={() => {
            inputRef.current?.blur();
            onSubmit();
          }}
        />
      </View>
    </View>
  );
});
