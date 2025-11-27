import { AnalyticsManager, EventEnum } from '@managers';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
} from '@components';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { colors, dimensions } from '@foundation';
import { useMemo, useRef, useState } from 'react';
import { useSchmoozedYouAISearch, useSchmoozedYouMatchesV2 } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import LottieView from 'lottie-react-native';
import MatchItem from '../MatchItem';
import { MatchProfile } from '@api/v3/matches/types';
import NoSearchResultsBottomSheet from '../NoSearchResultsBottomSheet/NoSearchResultsBottomSheet';

const AISearchScreen = ({ navigation }) => {
  const searchBarRef = useRef<SearchBarRef>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);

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

  const { data: aiSearchResults } = useSchmoozedYouAISearch({
    query: searchTerm,
    enabled: searchTerm.length > 0 && isSearching,
    onError: () => {
      console.log('onError', aiSearchResults?.length);

      if (aiSearchResults?.length === 0 || !aiSearchResults) {
        setTimeout(() => {
          noSearchResultsBottomSheetRef.current?.present();
        }, 1000);
      }
      setIsSearching(false);
    },
    onSuccess: (data) => {
      console.log('onSuccess');
      if (data?.length === 0 || !data) {
        noSearchResultsBottomSheetRef.current?.present();
      }
      setIsSearching(false);
    },
  });

  const handleSearch = (text: string) => {
    setSearchTerm(text);
  };

  const handleSubmit = () => {
    primitiveStorage.set(MetaInfoStorageKeys.AISearchTerm, searchTerm);
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
    }, 3000);
  };

  return (
    <ScreenFrame>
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
              navigation.goBack();
            }}
          >
            <CrossIcon color={colors.primary.yaleBlue} size={20} />
          </Pressable>

          <View style={styles.headingWrapper}>
            <OutlinedText variant="h3">AI Search</OutlinedText>
          </View>
        </View>
        <SearchBar
          ref={searchBarRef}
          placeholder="Find a guy with specs"
          returnKeyLabel="Submit"
          onChangeText={handleSearch}
          onSubmitEditing={handleSubmit}
        />
        <Show
          when={isSearching}
          fallback={
            <Show
              when={(aiSearchResults?.length ?? 0) > 0}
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
                    }}
                  >
                    Search all {data?.totalCounts.totalSyMatchesCount} matches
                  </StyledText>
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/schmoozed-you-matches-screen/ai-search-bg.webp')}
                    style={{
                      width: '100%',
                      flex: 1,
                    }}
                  />
                </View>
              }
            >
              <View
                style={{
                  marginBottom: 120,
                }}
              >
                <StyledText>Matches based on search</StyledText>
                <FlatList
                  data={aiSearchResults}
                  numColumns={2}
                  renderItem={renderItem}
                  showsVerticalScrollIndicator={false}
                  keyExtractor={(item) =>
                    item.otherUserProfile.userId.toString()
                  }
                />
              </View>
            </Show>
          }
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/ai-search-bg.webp')}
            style={{
              width: '100%',
              flex: 1,
            }}
          />
          <LottieView
            autoPlay
            loop
            source={require('@lottie/common/ai-search-anim.json')}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          />
        </Show>
      </View>
      <BottomSheet ref={noSearchResultsBottomSheetRef}>
        <NoSearchResultsBottomSheet searchTerm={searchTerm} />
      </BottomSheet>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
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
});

export default AISearchScreen;
