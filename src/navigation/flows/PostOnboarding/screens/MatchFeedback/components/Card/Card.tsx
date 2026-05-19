import { PrimaryButton, ScrollIndicator, Show } from '@components';
import {
  useFetchInitData,
  useMatchFeedbackMutation,
  useOtherUserDetailsQuery,
  useScrollPercent,
} from '@hooks';
import {
  BasicUserDetails,
  ProfilePicTile,
} from '@navigation/flows/PostOnboarding/components';
import {
  BingeListField,
  HumorMatchCard,
  InterestsListField,
  LocationField,
  MoreSectionsField,
  MusicListField,
  PersonalityInsightsField,
  PhotoDumpField,
  ProfessionField,
  PromptAnswerField,
  UgcMemesField,
} from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import type { CardWithDataProps, MatchFeedbackData, Props } from './types';

import { dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { Prompt } from '@types';
import { getAge } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import { JSX, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated as RNAnimated, View } from 'react-native';
import Animated from 'react-native-reanimated';
import LikeThumbButton from '../LikeThumbButton';
import TapLikeInfoView from '../TapLikeInfoView';
import styles from './styles';

const excludedKeys = ['movie_ids', 'tv_show_ids'];
const Card = ({ userId, onSuccess }: CardWithDataProps) => {
  const { data } = useOtherUserDetailsQuery({ userId });
  // useScreenCapture();

  return (
    <Show
      when={!!data}
      fallback={
        <View style={styles.lottieView}>
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      }
    >
      <CardContent userData={data!} onSuccess={onSuccess} />
    </Show>
  );
};

const CardContent = ({ userData, onSuccess }: Props) => {
  const { data: maxMatchFeedbackSection = 0 } = useFetchInitData({
    select: (data) => data.matchFeedbackConfig.maxFeedbackSectionCount,
  });
  const { matchDetails, otherUserProfile, matchCompatibility } = userData;
  const [isPovCardVisible, setIsPovCardVisible] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [povCardDimensions, setPovCardDimensions] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const slideAnim = useRef(new RNAnimated.Value(100)).current;
  const [showSubmit, setShowSubmit] = useState(true);
  const schmoozePredictsList = useMemo(() => {
    const modifiedList = [...matchCompatibility.pov];
    if (matchCompatibility.version == 0) {
      modifiedList.unshift(matchCompatibility.pov[0]);
    }
    return modifiedList.filter((item) => item.cardType === 'schmooze_predicts');
  }, [matchCompatibility.pov, matchCompatibility.version]);

  const { scrollPercent, updateScrollPercent } = useScrollPercent({
    onUpdate: (percent, _, offsetY) => {
      const notVisible = povCardDimensions.y + povCardDimensions.height * 0.7;
      const minHeight = povCardDimensions.height * 0.65;
      if (offsetY > notVisible) {
        setIsPovCardVisible(false);
      } else if (contentHeight + offsetY > minHeight + povCardDimensions.y) {
        setIsPovCardVisible(true);
      } else {
        setIsPovCardVisible(false);
      }
    },
  });
  const variant = 'blue';
  const isBFF = matchDetails.isBffMatch;
  const profession = {
    Work: otherUserProfile.work,
    College: otherUserProfile.school,
    'Languages I know': otherUserProfile.languages?.join(', '),
    occupationalStatus: '',
  };
  const moreSections = {
    datingIntentions: otherUserProfile.datingIntentions,
    religiousBelief: otherUserProfile.religiousBelief,
    height: otherUserProfile.height,
    drinkingHabit: otherUserProfile.drinkingHabit,
    smokingHabit: otherUserProfile.smokingHabit,
    sunsign: otherUserProfile.sunsign,
  };
  const hasValueNotUndefined = (
    obj: Record<string, string | undefined>
  ): boolean => Object.values(obj).some((value) => value != null);

  const hasMoreSections = hasValueNotUndefined(moreSections);

  useEffect(() => {
    RNAnimated.timing(slideAnim, {
      toValue: showSubmit ? 0 : 100,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [showSubmit, slideAnim]);

  const { mutate: sendFeedback } = useMatchFeedbackMutation({
    onSuccess: onSuccess,
  });
  const [matchFeedbackData, setMatchFeedbackData] = useState<
    Partial<MatchFeedbackData>
  >({});
  const filteredKeyCount = Object.entries(matchFeedbackData).filter(
    ([key]) => !excludedKeys.includes(key)
  ).length;
  const allTvShows = useMemo(() => {
    return otherUserProfile.watchlist
      .filter((item) => item.type === 'tv_shows')
      .map((item) => item.id);
  }, [otherUserProfile.watchlist]);
  const allMovies = useMemo(() => {
    return otherUserProfile.watchlist
      .filter((item) => item.type === 'movies')
      .map((item) => item.id);
  }, [otherUserProfile.watchlist]);

  const toggle = useCallback(
    <K extends keyof MatchFeedbackData>(
      key: K,
      value: MatchFeedbackData[K],
      onSelect: () => void
    ) => {
      setMatchFeedbackData((prev) => {
        if (filteredKeyCount >= maxMatchFeedbackSection && !(key in prev)) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          Toast.show({
            visibilityTime: 2500,
            type: 'infoIconToast',
            props: {
              text: `Limit is ${maxMatchFeedbackSection} section. Click submit to save`,
            },
            position: 'bottom',
          });
          return { ...prev };
        }
        const current = prev[key];
        // UGC, Insights, Media IDs
        if (
          (key === 'ugc_memes_ids' ||
            key === 'user_meme_insights_ids' ||
            key === 'user_media_ids') &&
          Array.isArray(value) &&
          typeof value[0] === 'number'
        ) {
          const item = value[0] as number;
          const currentArray = (current as number[]) ?? [];
          const exists = currentArray.includes(item);
          const updatedArray = exists
            ? currentArray.filter((v) => v !== item)
            : [...currentArray, item];
          const updated = { ...prev };
          if (updatedArray.length > 0) {
            updated[key] = updatedArray as MatchFeedbackData[K];
            if (!exists) onSelect();
          } else {
            delete updated[key];
          }
          return updated;
        }
        // Prompt Responses
        if (key === 'bio_prompt_responses' && Array.isArray(value)) {
          const item = value[0] as Prompt;
          const currentArray = (current as Prompt[]) ?? [];
          const exists = currentArray.some((v) => v.prompt === item.prompt);
          const updatedArray = exists
            ? currentArray.filter((v) => v.prompt !== item.prompt)
            : [...currentArray, item];
          const updated = { ...prev };
          if (updatedArray.length > 0) {
            updated[key] = updatedArray as MatchFeedbackData[K];
            if (!exists) onSelect();
          } else {
            delete updated[key];
          }
          return updated;
        }
        // Interests
        if (key === 'user_interest_ids' && Array.isArray(value)) {
          const exists =
            !!current && Array.isArray(current) && current.length > 0;
          const updated = { ...prev };
          if (exists) {
            delete updated[key];
          } else {
            updated[key] = value as MatchFeedbackData[K];
            onSelect();
          }
          return updated;
        }
        // Movie toggle
        if (key === 'movies') {
          if (current) {
            const updated = { ...prev };
            delete updated[key];
            delete updated['tv_show_ids'];
            delete updated['movie_ids'];
            return updated;
          } else {
            onSelect();
            return {
              ...prev,
              movies: true,
              ...(allTvShows.length > 0 && { tv_show_ids: allTvShows }),
              ...(allMovies.length > 0 && { movie_ids: allMovies }),
            };
          }
        }
        // Boolean or simple toggle
        const isSame = JSON.stringify(current) === JSON.stringify(value);
        if (isSame || value === false) {
          const updated = { ...prev };
          delete updated[key];
          return updated;
        }
        onSelect();
        return {
          ...prev,
          [key]: value,
        };
      });
    },
    [allMovies, allTvShows, filteredKeyCount, maxMatchFeedbackSection]
  );

  const isSelected = useCallback(
    <K extends keyof MatchFeedbackData>(
      key: K,
      value: MatchFeedbackData[K]
    ): boolean => {
      const current = matchFeedbackData[key];
      if (
        key === 'ugc_memes_ids' ||
        key === 'user_meme_insights_ids' ||
        key === 'user_media_ids'
      ) {
        const item = value[0] as number;
        const currentArray = (current as number[]) ?? [];
        return currentArray.includes(item);
      }
      if (key === 'bio_prompt_responses' && Array.isArray(value)) {
        const item = value[0] as Prompt;
        const currentArray = (current as Prompt[]) ?? [];
        return currentArray.some((v) => v.prompt === item.prompt);
      }
      if (key === 'user_interest_ids') {
        const currentArray = (current as number[]) ?? [];
        return currentArray.length > 0;
      }
      return JSON.stringify(matchFeedbackData[key]) === JSON.stringify(value);
    },
    [matchFeedbackData]
  );

  const callEvent = useCallback((section: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchFeedback,
      eventName: 'Like',
      properties: {
        section,
      },
    });
  }, []);

  const onPressSubmit = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchFeedback,
      eventName: 'profile feedback submit',
    });
    const feedbackData = Object.fromEntries(
      Object.entries(matchFeedbackData).filter(([key]) => key !== 'movies')
    );
    sendFeedback({
      otherUserId: otherUserProfile.userId,
      payload: feedbackData,
    });
  };

  const onPressLikeInfo = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchFeedback,
      eventName: 'profile info top bar',
    });
  };

  useEffect(() => {
    setShowSubmit(filteredKeyCount > 0);
  }, [filteredKeyCount]);

  return isBFF ? (
    <View style={styles.wrapper}>
      <PaddedWrapper>
        <ProfilePicTile
          compliment={null}
          isSuperLiked={false}
          name={otherUserProfile.firstName}
          variant={variant}
          mediaDetails={{
            url: otherUserProfile.userMedia[0]?.photoUrl ?? '',
            blurHash: otherUserProfile.userMedia[0].contentBlurhash ?? '',
          }}
          showUGCBadge={
            otherUserProfile.ugcUserData.type === 'UGC_FEATURED_CREATOR'
          }
        >
          {/* give dummy values later */}
          <BasicUserDetails
            age={getAge(new Date(otherUserProfile.dob)) ?? 0}
            gender={otherUserProfile.gender}
            isVerified={otherUserProfile.isProfileVerified}
            name={otherUserProfile.firstName}
            pronouns={otherUserProfile.pronouns}
            showActiveStatus={false}
          />
        </ProfilePicTile>
      </PaddedWrapper>
    </View>
  ) : (
    <View style={styles.wrapper}>
      <TapLikeInfoView
        name={otherUserProfile.firstName}
        onPress={onPressLikeInfo}
      />
      <Animated.ScrollView
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.card}
        contentContainerStyle={[
          styles.contentContainerStyle,
          showSubmit && styles.scrollViewBottom,
        ]}
        onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
        onScroll={updateScrollPercent}
      >
        <PaddedWrapper>
          <ProfilePicTile
            compliment={null}
            isSuperLiked={false}
            name={otherUserProfile.firstName}
            showUGCBadge={false}
            variant={variant}
            likeSectionButton={
              <LikeThumbButton
                isActive={isSelected('user_media_ids', [
                  otherUserProfile.userMedia[0].userMediaId,
                ])}
                onTapLike={() => {
                  toggle(
                    'user_media_ids',
                    [otherUserProfile.userMedia[0].userMediaId],
                    () => callEvent('Main photo')
                  );
                }}
              />
            }
            mediaDetails={{
              url: otherUserProfile.userMedia[0]?.photoUrl ?? '',
              blurHash: otherUserProfile.userMedia[0].contentBlurhash ?? '',
            }}
            onPressPhoto={() => {}}
          >
            {/* give dummy values later */}
            <BasicUserDetails
              age={getAge(new Date(otherUserProfile.dob)) ?? 0}
              gender={otherUserProfile.gender}
              isVerified={otherUserProfile.isProfileVerified}
              name={otherUserProfile.firstName}
              pronouns={otherUserProfile.pronouns}
              showActiveStatus={false}
            />
          </ProfilePicTile>
        </PaddedWrapper>

        {/* POV card if 1 or more */}
        <Show when={schmoozePredictsList.length > 0}>
          <View onLayout={(e) => setPovCardDimensions(e.nativeEvent.layout)}>
            <HumorMatchCard
              humorScore={matchDetails.humorMatchPercentage.toString()}
              isPovCardVisible={isPovCardVisible}
              matchID={otherUserProfile.userId}
              matchName={otherUserProfile.firstName}
              matchProfilePhoto={otherUserProfile.userMedia[0]?.photoUrl ?? ''}
              povDetails={matchCompatibility.pov}
              screen="MatchProfile"
              variant={variant}
              version={matchCompatibility.version}
              likeSectionButton={
                <LikeThumbButton
                  isActive={isSelected('match_compatibility', true)}
                  onTapLike={() => {
                    toggle(
                      'match_compatibility',
                      !isSelected('match_compatibility', true),
                      () => callEvent('POV')
                    );
                  }}
                />
              }
            />
          </View>
        </Show>

        <Show
          when={
            !!profession.Work ||
            !!profession.College ||
            !!profession['Languages I know']
          }
        >
          <PaddedWrapper>
            <ProfessionField
              profession={profession}
              variant={variant}
              likeSectionButton={(section: string) => {
                return (
                  <LikeThumbButton
                    key={section}
                    isActive={isSelected(
                      section === 'Work'
                        ? 'work'
                        : section === 'College'
                        ? 'school'
                        : 'languages',
                      section === 'Work'
                        ? otherUserProfile.work
                        : section === 'College'
                        ? otherUserProfile.school
                        : otherUserProfile.languages
                    )}
                    onTapLike={() => {
                      toggle(
                        section === 'Work'
                          ? 'work'
                          : section === 'College'
                          ? 'school'
                          : 'languages',
                        section === 'Work'
                          ? otherUserProfile.work
                          : section === 'College'
                          ? otherUserProfile.school
                          : otherUserProfile.languages,
                        () =>
                          callEvent(
                            section === 'Work'
                              ? 'Work'
                              : section === 'College'
                              ? 'College'
                              : 'Language'
                          )
                      );
                    }}
                  />
                );
              }}
            />
          </PaddedWrapper>
        </Show>

        {/* Photo Dump */}
        <Show when={otherUserProfile.userMedia.length > 1}>
          <PaddedWrapper>
            <PhotoDumpField
              otherUserId={otherUserProfile.userId}
              ownerName={otherUserProfile.firstName}
              variant={variant}
              data={otherUserProfile.userMedia.slice(1).map((item) => ({
                contentBlurhash: item.contentBlurhash,
                photoUrl: item.photoUrl,
                photoId: item.userMediaId,
              }))}
              likeSectionButton={(itemID: number) => {
                return (
                  <LikeThumbButton
                    key={itemID}
                    isActive={isSelected('user_media_ids', [itemID])}
                    onTapLike={() => {
                      toggle('user_media_ids', [itemID], () =>
                        callEvent('Photos')
                      );
                    }}
                  />
                );
              }}
            />
          </PaddedWrapper>
        </Show>

        <Show when={hasMoreSections}>
          <PaddedWrapper>
            <MoreSectionsField
              moreSections={moreSections}
              variant={variant}
              likeSectionButton={(section: string, isSmall: boolean) => {
                return (
                  <LikeThumbButton
                    key={section}
                    size={isSmall ? 'sm' : 'md'}
                    isActive={isSelected(
                      section === 'height'
                        ? 'height'
                        : section === 'drinkingHabit'
                        ? 'drinking_habit'
                        : 'dating_intentions',
                      section === 'height'
                        ? otherUserProfile.height
                        : section === 'drinkingHabit'
                        ? otherUserProfile.drinkingHabit
                        : otherUserProfile.datingIntentions
                    )}
                    onTapLike={() => {
                      toggle(
                        section === 'height'
                          ? 'height'
                          : section === 'drinkingHabit'
                          ? 'drinking_habit'
                          : 'dating_intentions',
                        section === 'height'
                          ? otherUserProfile.height
                          : section === 'drinkingHabit'
                          ? otherUserProfile.drinkingHabit
                          : otherUserProfile.datingIntentions,
                        () =>
                          callEvent(
                            section === 'height'
                              ? 'Height'
                              : section === 'drinkingHabit'
                              ? 'Drinking'
                              : 'Dating goals'
                          )
                      );
                    }}
                  />
                );
              }}
            />
          </PaddedWrapper>
        </Show>
        {/* Bio & Prompt */}

        {otherUserProfile.userMemeInsights.length > 0 ? (
          <PaddedWrapper>
            <PersonalityInsightsField
              data={otherUserProfile.userMemeInsights}
              matchType={'schmooze'}
              variant={variant}
              likeSectionButton={(itemID: number) => {
                return (
                  <LikeThumbButton
                    key={itemID}
                    isActive={isSelected('user_meme_insights_ids', [itemID])}
                    onTapLike={() => {
                      toggle('user_meme_insights_ids', [itemID], () =>
                        callEvent('Schmooze insight')
                      );
                    }}
                  />
                );
              }}
            />
          </PaddedWrapper>
        ) : null}
        <Show
          when={otherUserProfile.ugcUserData.profileUgcMemes.items.length > 0}
        >
          <PaddedWrapper>
            <UgcMemesField
              data={otherUserProfile.ugcUserData.profileUgcMemes.items}
              flow="match"
              otherUserId={otherUserProfile.userId}
              ownerName={otherUserProfile.firstName}
              variant={variant}
              likeSectionButton={(itemID: number) => {
                return (
                  <LikeThumbButton
                    key={itemID}
                    isActive={isSelected('ugc_memes_ids', [itemID])}
                    onTapLike={() => {
                      toggle('ugc_memes_ids', [itemID], () =>
                        callEvent('My memes')
                      );
                    }}
                  />
                );
              }}
              totalCount={
                otherUserProfile.ugcUserData.profileUgcMemes.totalCount
              }
            />
          </PaddedWrapper>
        </Show>

        {otherUserProfile.bioPromptResponses.length > 0 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={otherUserProfile.bioPromptResponses[0].response}
              index={0}
              prompt={otherUserProfile.bioPromptResponses[0].prompt}
              variant={variant}
              likeSectionButton={
                <LikeThumbButton
                  isActive={isSelected('bio_prompt_responses', [
                    otherUserProfile.bioPromptResponses[0],
                  ])}
                  onTapLike={() => {
                    toggle(
                      'bio_prompt_responses',
                      [otherUserProfile.bioPromptResponses[0]],
                      () => callEvent('Prompt')
                    );
                  }}
                />
              }
            />
          </PaddedWrapper>
        ) : null}

        {(otherUserProfile?.userInterests?.length ?? 0) > 0 ? (
          <PaddedWrapper>
            <InterestsListField
              interests={otherUserProfile.userInterests}
              matchType={'schmooze'}
              variant={variant}
              likeSectionButton={
                <LikeThumbButton
                  isActive={isSelected(
                    'user_interest_ids',
                    otherUserProfile.userInterests.map(
                      (interest) => interest.id
                    )
                  )}
                  onTapLike={() => {
                    toggle(
                      'user_interest_ids',
                      otherUserProfile.userInterests.map(
                        (interest) => interest.id
                      ),
                      () => callEvent('Interests')
                    );
                  }}
                />
              }
            />
          </PaddedWrapper>
        ) : null}

        {/* Watchlist */}
        <Show when={otherUserProfile.watchlist.length > 0}>
          <PaddedWrapper>
            <BingeListField
              data={otherUserProfile.watchlist}
              ownerName={otherUserProfile.firstName}
              variant={variant}
              likeSectionButton={
                <LikeThumbButton
                  isActive={isSelected('movies', true)}
                  onTapLike={() => {
                    toggle('movies', !isSelected('movies', true), () =>
                      callEvent('Bingelist')
                    );
                  }}
                />
              }
            />
          </PaddedWrapper>
        </Show>

        {/* Music List */}
        <Show when={otherUserProfile.artists.length > 0}>
          <PaddedWrapper>
            <MusicListField
              data={otherUserProfile.artists}
              ownerName={otherUserProfile.firstName}
              variant={variant}
              likeSectionButton={
                <LikeThumbButton
                  isActive={isSelected(
                    'artist_ids',
                    otherUserProfile.artists.map((artist) => artist.id)
                  )}
                  onTapLike={() => {
                    toggle(
                      'artist_ids',
                      otherUserProfile.artists.map((artist) => artist.id),
                      () => callEvent('Playlist')
                    );
                  }}
                />
              }
            />
          </PaddedWrapper>
        </Show>

        {otherUserProfile.bioPromptResponses.length > 1 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={otherUserProfile.bioPromptResponses[1].response}
              index={1}
              prompt={otherUserProfile.bioPromptResponses[1].prompt}
              variant={variant}
              likeSectionButton={
                <LikeThumbButton
                  isActive={isSelected('bio_prompt_responses', [
                    otherUserProfile.bioPromptResponses[1],
                  ])}
                  onTapLike={() => {
                    toggle(
                      'bio_prompt_responses',
                      [otherUserProfile.bioPromptResponses[1]],
                      () => callEvent('Prompt')
                    );
                  }}
                />
              }
            />
          </PaddedWrapper>
        ) : null}

        {/* Location */}
        {otherUserProfile?.hometown ? (
          <PaddedWrapper>
            <LocationField
              hometown={otherUserProfile.hometown}
              variant={variant}
              likeSectionButton={
                <LikeThumbButton
                  isActive={isSelected('hometown', otherUserProfile.hometown)}
                  onTapLike={() => {
                    toggle('hometown', otherUserProfile.hometown, () =>
                      callEvent('Hometown')
                    );
                  }}
                />
              }
            />
          </PaddedWrapper>
        ) : null}
      </Animated.ScrollView>

      <View style={styles.indicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
      <RNAnimated.View
        style={[
          styles.submitButtonWrapper,
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.submitButton}>
          <PrimaryButton label="Submit" size="lg" onPress={onPressSubmit} />
        </View>
      </RNAnimated.View>
    </View>
  );
};

export default Card;

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: dimensions[5] }}>{children}</View>;
};
