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
  useToPokeProfiles,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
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
  Keyboard,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { SyMiniViewProfile } from '@api/v3/matches/types';
import FastImage from '@d11/react-native-fast-image';
import { PIAccuracyFeedbackSheet } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { default as LottieView } from 'lottie-react-native';
import { EventRegister } from 'react-native-event-listeners';
import { TextInput } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { KeyboardAdjustableFrame } from '../../../../../ChatMessages/components';
import { useCalculateSyGrid } from '../../hooks';
import MatchItem from '../MatchItem';
import NoSearchResultsBottomSheet from '../NoSearchResultsBottomSheet/NoSearchResultsBottomSheet';

const AISearchScreen = ({ navigation, route }) => {
  const { mutate: feedbackMutation } = useSubmitAiSearchFeedbackMutation({});
  const source = route.params?.source;
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [initialSearchView, setInitialSearchView] = useState(true);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const { sections: syGrid } = useCalculateSyGrid();
  const u2_pokes_count = useMemo(() => {
    return syGrid?.find((item) => item.title == 'Poked you')?.data?.length ?? 0;
  }, [syGrid]);
  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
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
    item: SyMiniViewProfile;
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

          AnalyticsManager.logEvent({
            eventType: EventEnum.AISearchResult,
            eventName: 'Profile Clicked',
            properties: {
              index_of_match: index,
              screen: 'SchmoozedYou',
              other_user_id: item.otherUserProfile.userId,
              action,

              profile_verified: item.otherUserProfile.isProfileVerified,
              premium_interaction: item.matchUserActions.isSuperliked
                ? 'superliked'
                : item.matchUserActions.compliments.length > 0
                ? 'complimented'
                : item.matchUserActions.pokeNote
                ? 'poked'
                : undefined,
              // prompt_count: item.otherUserProfile.bioPromptResponses.length,
              // photo_count: item.otherUserProfile.userMedia.length,
              // profile_completition:
              //   item.otherUserProfile.profileCompletionPercentage,

              is_poke_profile: item.matchUserActions.pokeNote ? 'yes' : 'no',
              action_on_match: action,
              history_cta_visible: isSearchHistoryAvailable,
            },
          });

          navigation.navigate('ReactToMatch', {
            item,
            from: 'aiSearch',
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

  const { data: searchData, isFetching } = useSchmoozedYouAISearch({
    query: searchTerm,
    enabled: searchTerm.length >= 3 && !initialSearchView,
    onError: () => {
      const aiSearchResults = searchData?.sy_matches ?? [];
      if (aiSearchResults?.length === 0) {
        setTimeout(() => {
          noSearchResultsBottomSheetRef.current?.present();
          AnalyticsManager.logEvent({
            eventType: EventEnum.NoSearchResultsBottomSheet,
            eventName: 'Appeared',
            properties: {
              history_cta_visible: isSearchHistoryAvailable,
              syProfiles: syGrid.reduce(
                (acc, curr) => acc + (curr?.data?.length || 0),
                0
              ),
              pokeProfiles: pokeProfiles?.length,
              search_query: searchTerm,
              no_of_results: aiSearchResults?.length ?? 0,
            },
          });
        }, 1000);
      }
    },
    onSuccess: (data) => {
      if (data?.sy_matches?.length === 0 || !data?.sy_matches) {
        noSearchResultsBottomSheetRef.current?.present();
        AnalyticsManager.logEvent({
          eventType: EventEnum.NoSearchResultsBottomSheet,
          eventName: 'Appeared',
          properties: {
            history_cta_visible: isSearchHistoryAvailable,
            syProfiles: syGrid.reduce(
              (acc, curr) => acc + (curr?.data?.length || 0),
              0
            ),
            pokeProfiles: pokeProfiles?.length,
            search_query: searchTerm,
            no_of_results: aiSearchResults?.length ?? 0,
          },
        });
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchResult,
        eventName: 'Appeared',
        properties: {
          no_of_results: data?.sy_matches?.length ?? 0,
          search_query: searchTerm,
          u2_pokes: u2_pokes_count,
          pokeProfiles: pokeProfiles?.length,
          history_cta_visible: isSearchHistoryAvailable,
          syProfiles: syGrid.reduce(
            (acc, curr) => acc + (curr?.data?.length || 0),
            0
          ),
        },
      });
    },
  });
  const aiSearchResults = searchData?.sy_matches;
  const searchId = searchData?.search_id;
  const feedbackSentRef = useRef<string[]>([]);

  const handleSearch = (text: string) => {
    setSearchTerm(text);
  };

  const handleSubmit = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AISearchScreen,
      eventName: 'Search CTA',
      properties: {
        history_cta_visible: isSearchHistoryAvailable,
        search_query: searchTerm,
        u2_pokes: u2_pokes_count,
        pokeProfiles: pokeProfiles?.length,
        syProfiles: syGrid.reduce(
          (acc, curr) => acc + (curr?.data?.length || 0),
          0
        ),
      },
    });
    primitiveStorage.set(MetaInfoStorageKeys.AISearchTerm, searchTerm);
    setInitialSearchView(false);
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

  useEffect(() => {
    const listenerShow = Keyboard.addListener('keyboardDidShow', (event) =>
      setKeyboardHeight(event.endCoordinates.height)
    );
    const listenerHide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardHeight(0)
    );
    return () => {
      listenerShow.remove();
      listenerHide.remove();
    };
  }, []);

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
          AnalyticsManager.logEvent({
            eventType: EventEnum.AISearchScreen,
            eventName: 'Feedback CTA',
            properties: {
              search_query: searchTerm,
              history_cta_visible: isSearchHistoryAvailable,
              no_of_results: aiSearchResults?.length ?? 0,
            },
          });
        }}
      >
        Have feedback?
      </StyledText>
    );
  }, [aiSearchResults?.length, isSearchHistoryAvailable, searchId, searchTerm]);
  const submitCustomFeedback = useCallback(
    (feedback: string) => {
      setTimeout(() => {
        piAccuracyFeedbackSheetRef.current?.dismiss();
      }, 1000);
      feedbackSentRef.current.push(searchId || '');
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

      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchScreen,
        eventName: 'Feedback Submitted',
        properties: {
          history_cta_visible: isSearchHistoryAvailable,
          search_query: searchTerm,
          no_of_results: aiSearchResults?.length ?? 0,
        },
      });
    },
    [
      aiSearchResults?.length,
      feedbackMutation,
      isSearchHistoryAvailable,
      searchId,
      searchTerm,
    ]
  );
  const [matchExplored, setMatchExplored] = useState(false);
  useEffect(() => {
    const unsubscribe = EventRegister.addEventListener('match_explored', () => {
      setMatchExplored(true);
    });
    return () => {
      if (unsubscribe) EventRegister.removeEventListener(unsubscribe as string);
    };
  }, []);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AISearchScreen,
      eventName: 'Appeared',
      properties: {
        search_history_count: searchHistory.length,
        u2_pokes: u2_pokes_count,
        pokeProfiles: pokeProfiles?.length,
        syProfiles: syGrid.reduce(
          (acc, curr) => acc + (curr?.data?.length || 0),
          0
        ),
      },
    });
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const searchAgain = useCallback(() => {
    setSearchTerm('');
    setInitialSearchView(true);
    setMatchExplored(false);
  }, []);
  const pagePlaceholder = useMemo(() => {
    if (source === 'SCHMOOZED_YOU') {
      return `Search all ${
        data?.filterConfig.filters.find((filter) => filter.key === 'all')
          ?.count ?? 0
      } matches`;
    }
    return 'Search all profiles in schmooze';
  }, [data?.filterConfig.filters, source]);
  return (
    <ScreenFrame>
      <ImageBackground
        resizeMode="contain"
        style={{ flex: 1 }}
        source={
          isFetching || !initialSearchView
            ? undefined
            : require('@images/schmoozed-you-matches-screen/ai-search-bg.webp')
        }
      >
        <KeyboardAdjustableFrame
          style={{
            marginBottom: keyboardHeight > 0 ? 8 : 24,
          }}
        >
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
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.AISearchScreen,
                    eventName: 'close',
                  });
                  setSearchTerm('');
                  setInitialSearchView(true);
                  setMatchExplored(false);
                }}
              >
                <CrossIcon color={colors.primary.yaleBlue} size={20} />
              </Pressable>

              <View style={styles.headingWrapper}>
                <OutlinedText variant="h3">
                  {initialSearchView
                    ? source === 'SCHMOOZED_YOU'
                      ? 'AI Search'
                      : 'AI profile search'
                    : 'Results'}
                </OutlinedText>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: dimensions[4],
                }}
              >
                {isSearchHistoryAvailable &&
                initialSearchView &&
                !isFetching ? (
                  <Pressable
                    hitSlop={16}
                    onPress={() => {
                      AnalyticsManager.logEvent({
                        eventType: EventEnum.AISearchScreen,
                        eventName: 'History CTA',
                      });
                      navigation.navigate('AISchmoozedYouSearchHistory', {
                        onSearchWithHistory: (history: string) => {
                          setSearchTerm(history);
                          setTimeout(() => {
                            EventRegister.emit('open_keyboard');
                          }, 500);
                          AnalyticsManager.logEvent({
                            eventType: EventEnum.AISearchHistory,
                            eventName: 'search CTA',
                            properties: {
                              query: history,
                              no_of_queries: searchHistory?.length ?? 0,
                            },
                          });
                        },
                        onDeleteHistory: (history: string) => {
                          AnalyticsManager.logEvent({
                            eventType: EventEnum.AISearchHistory,
                            eventName: 'Delete CTA',
                            properties: {
                              no_of_queries: searchHistory?.length ?? 0,
                              query: history,
                            },
                          });
                        },
                      });
                    }}
                  >
                    <SearchHistoryIcon />
                  </Pressable>
                ) : null}
              </View>
            </View>
            {matchExplored ? (
              <MatchesExplored searchAgain={searchAgain} />
            ) : null}
            {!matchExplored && (
              <Show
                when={isFetching}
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
                          {pagePlaceholder}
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
            )}
          </View>
          {!matchExplored && (
            <Show when={initialSearchView}>
              <SearchBar
                searchTerm={searchTerm}
                onChangeText={handleSearch}
                onSubmit={handleSubmit}
              />
            </Show>
          )}
        </KeyboardAdjustableFrame>
      </ImageBackground>
      {!matchExplored && (
        <BottomSheet
          ref={noSearchResultsBottomSheetRef}
          onDismiss={() => {
            setSearchTerm('');
            setInitialSearchView(true);
          }}
        >
          <NoSearchResultsBottomSheet searchTerm={searchTerm} />
        </BottomSheet>
      )}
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
const MatchesExplored = React.memo(
  ({ searchAgain }: { searchAgain: () => void }) => {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background.arcticBlue,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            maxWidth: '75%',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FastImage
            source={require('@images/explore-search.webp')}
            style={{ width: 90, aspectRatio: 1 }}
          />
          <View style={{ height: dimensions[4] }} />
          <StyledText style={{ textAlign: 'center' }} variant="b-ultra">
            All matches explored. Try a different search
          </StyledText>
          <View style={{ height: dimensions[4] }} />
          <Pressable
            style={{
              paddingVertical: dimensions[1],
              paddingHorizontal: dimensions[2],
              borderWidth: 1,
              borderColor: colors.primary.yaleBlue,
              borderRadius: borderRadii.md,
            }}
            onPress={searchAgain}
          >
            <StyledText
              style={{ color: colors.primary.yaleBlue }}
              variant="b1-m"
            >
              Search again
            </StyledText>
          </Pressable>
        </View>
      </View>
    );
  }
);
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
        autoCapitalize="none"
        autoCorrect={false}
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
