import { AnalyticsManager, EventEnum } from '@managers';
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
} from '../Fields';
import { BottomSheet, BottomSheetRef, LoadingModal, Show } from '@components';
import {
  JSX,
  createContext,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LayoutChangeEvent, Modal, View } from 'react-native';
import {
  MatchSuggestionScreenNavigationProp,
  isMatchRecNudgeShown,
  setMatchRecNudgeShown,
} from '@navigation/flows/PostOnboarding/screens/MatchRec/types';
import {
  useAiProfileFeatureStatus,
  useFetchAvailableItems,
  useFetchInitData,
  usePhotoNudge,
  usePromptNudge,
  useUserDetailsQuery,
} from '@hooks';

import ActionSection from '../ActionSection';
import AiComplimentNudgeSheet from '../AiComplimentNudgeSheet';
import AiIComplimentView from '../AiICompliment';
import BasicUserDetails from '../../../BasicUserDetails';
import ProfilePicTile from '../../../ProfilePicTile';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import type { Props } from './types';
import { SectionType } from '@api/v1';
import { dimensions } from '@foundation';
import { getAge } from '@utils';
import remoteConfig from '@react-native-firebase/remote-config';
import styles from './styles';
import { useMatchRecEligibleNudgeTrigger } from '@navigation/flows/PostOnboarding/utils';
import { useNavigation } from '@react-navigation/native';
import BioWidget from './Components/BioWidget';
import { useQuickPhotoUpload } from './hooks/useQuickPhotoUpload';

const getHasData = (field?: string | Array<unknown>) => {
  return !!field && field.length > 0;
};

const dummyHandlePress = (section, meta) => console.log(section, meta);
export const ComplimentSectionContext =
  createContext<(section: SectionType, meta?: { index?: number }) => void>(
    dummyHandlePress
  );
export const ReplyOnSectionContext = createContext<
  (meta: ProfileSectionReplyMeta) => void
>((meta) => console.log(meta));

const CardContent = ({
  data,
  matchType,
  onReportPress,
  openUgcSheet,
  openVerifiedSheet,
  schmoozeMatch,
  scrollPercent,
  snoozeMatch,
  superVibeMatch,
  variant,
  profileNudgePrompted = false,
  onPressMatchRec,
  setPovCardDimensions,
  isPovCardVisible,
  setActionButtonY,
  startTime = 0,
  backgroundTime = 0,
  onPressCompliment,
  show2xBlocker = false,
  profileID,
  forShortcut = false,
  isPokeProfile = false,
  onPressPopularTag,
  onClosePress,
  forUndo = false,
  undoFrom,
  isFromAiSearch = false,
  onPressMatchMakerInfo,
}: Props) => {
  const {
    matchDetails,
    otherUserProfile,
    matchCompatibility,
    matchUserActions,
    inviteYourCrushDetails,
  } = data;

  const { isLocked, photoDumpClearCount, u1PhotoCount } = usePhotoNudge(
    otherUserProfile.userMedia.length
  );
  const [indexToCompliment, setIndexToCompliment] = useState<number>(0);
  const { getDynamicMessage, shouldShowPromptNudge } = usePromptNudge({
    beforeMatch: true,
  });
  const showNudge = useMemo(
    () => shouldShowPromptNudge(otherUserProfile),
    [otherUserProfile, shouldShowPromptNudge]
  );
  const { message, highlightedWords } = useMemo(
    () => getDynamicMessage(otherUserProfile.gender),
    [getDynamicMessage, otherUserProfile.gender]
  );
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';

  const profession = {
    Work: otherUserProfile.work,
    College: otherUserProfile.school,
    'Languages I know': otherUserProfile.languages?.join(', '),
    occupationalStatus: otherUserProfile.occupationalStatus,
  };
  const moreSections = {
    religiousBelief: otherUserProfile.religiousBelief,
    height: otherUserProfile.height,
    drinkingHabit: otherUserProfile.drinkingHabit,
    smokingHabit: otherUserProfile.smokingHabit,
    sunsign: otherUserProfile.sunsign,
    datingIntentions: otherUserProfile.datingIntentions,
  };
  const hasValueNotUndefined = (
    obj: Record<string, string | undefined>
  ): boolean => {
    for (const key in obj) {
      if (obj[key]) return true;
    }
    return false;
  };

  const hasMoreSections = hasValueNotUndefined(moreSections);
  const { compliments, isSuperliked, pokeNote } = matchUserActions;

  const { data: config } = useFetchInitData();
  const haveFreeCompliment = useMemo(() => {
    return config?.userAppConfig.isFreeComplimentAvailable ?? false;
  }, [config?.userAppConfig.isFreeComplimentAvailable]);

  const { data: userDetails } = useUserDetailsQuery({});
  const { data: availableItems } = useFetchAvailableItems();
  const logAddComplimentsEvent = useCallback(
    (section: SectionType) => {
      const time_spent =
        startTime > 0
          ? Math.floor(
              Math.max(Date.now() - startTime - backgroundTime, 0) / 1000
            )
          : 0;
      const profileData = data?.otherUserProfile;
      const hasCaption =
        profileData?.userMedia?.some((item) => !!item.caption?.trim()) ?? false;
      const noOfInterests = profileData?.userInterests?.length ?? 0;
      const noOfInsights = profileData?.userMemeInsights?.length ?? 0;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Add compliments',
        properties: {
          complimenting_field: section,
          type: haveFreeCompliment ? 'Free' : 'Paid',
          otherUserId: profileData?.userId ?? -1,
          otherUserGender: profileData?.gender ?? '',
          myUserId: userDetails?.userId ?? -1,
          myGender: userDetails?.gender ?? '',
          profile_completion: profileData?.profileCompletionPercentage ?? 0,
          profile_verified: profileData?.isProfileVerified ?? false,
          photo_count: profileData?.userMedia?.length ?? 0,
          prompt_count: profileData?.bioPromptResponses?.length ?? 0,
          profile_likeness: profileData?.likeabilityPercentage ?? 0,
          reactions_on_profile: profileData?.matchActionOnUserCount ?? 0,
          interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
          insight_section_present: noOfInsights > 0 ? 'yes' : 'no',
          is_popular_profile:
            profileData?.popularProfileMeta?.isPopularProfile ?? false,
          popular_profile_nudge_shown: profileNudgePrompted,
          from_shortcut: forShortcut,
          ab_exp: 'quick_action_button',
          ab_exp_var: config?.matchreactionFabVariant ?? 'A',
          time_spent,
          has_compliment_balance:
            (availableItems?.itemsAvailable?.compliment ?? 0) > 0,
          caption_added: hasCaption ? 'yes' : 'no',
        },
      });
    },
    [
      config?.matchreactionFabVariant,
      availableItems?.itemsAvailable?.compliment,
      backgroundTime,
      data?.otherUserProfile,
      forShortcut,
      haveFreeCompliment,
      profileNudgePrompted,
      startTime,
      userDetails?.gender,
      userDetails?.userId,
    ]
  );

  const aiComplimentGuideSheetRef = useRef<BottomSheetRef>(null);
  const onTapUseAiCompliment = () => {
    aiComplimentGuideSheetRef.current?.dismiss();
    handleComplimentPress('PHOTO_DUMP', { index: 0 }, true);
  };
  const { isNudgeEligible, markNudgeShown, skipProfileForType } =
    useMatchRecEligibleNudgeTrigger();

  const showAICompliment = useMemo(
    () => matchType === 'pending' && (config?.isAiComplimentEnabled ?? false),
    [config?.isAiComplimentEnabled, matchType]
  );

  const onCloseComplimentScreen = useCallback(() => {
    if (showAICompliment) {
      const showModal =
        !isMatchRecNudgeShown &&
        isNudgeEligible('AI_COMPLIMENT', data.otherUserProfile.userId);
      if (showModal) {
        setMatchRecNudgeShown(true);
        markNudgeShown('AI_COMPLIMENT', data.otherUserProfile.userId);
        aiComplimentGuideSheetRef.current?.present();
      }
    }
  }, [
    isNudgeEligible,
    showAICompliment,
    data.otherUserProfile.userId,
    markNudgeShown,
  ]);

  const onTryTravelPass = useCallback(() => {
    navigation.navigate('Monetization', {
      screen: 'TravelPassScreen',
      params: {
        groupType: 'TRAVEL_PASS',
        source: 'Travel Pass',
      },
    });
  }, [navigation]);

  const totalUndosLeft = availableItems?.itemsAvailable?.undoSnooze ?? 0;
  const handleComplimentPress = useCallback(
    (section: SectionType, meta?: { index: number }, fromAi?: boolean) => {
      if (onPressCompliment) {
        onPressCompliment();
        if (show2xBlocker) return;
      }
      logAddComplimentsEvent(section);
      const itemIndex =
        section === 'ARTISTS' || section === 'WATCHLIST'
          ? 0
          : indexToCompliment;
      if (forUndo && totalUndosLeft < 1) {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'UNDO_SNOOZE',
            isSwipeable: false,
            source: undoFrom === 'shortcut' ? 'Shortcut screen' : 'Meme Card',
          },
        });
        return;
      }
      navigation.navigate('Compliment', {
        startTime: Math.max(startTime - backgroundTime, 0),
        section,
        index: meta ? meta.index : itemIndex,
        nudgePrompted: profileNudgePrompted,
        flow: 'normal',
        profileID,
        userProfile: forShortcut ? data : undefined,
        aiSearchProfile: isFromAiSearch ? data : undefined,
        undoProfile: forUndo ? data : undefined,
        onClose: onCloseComplimentScreen,
        fromAICompliment: fromAi ?? false,
        sourceName: profileNudgePrompted
          ? forShortcut
            ? 'Shortcut Profile | Popular Nudge'
            : 'U1 Profile | Popular Nudge'
          : forShortcut
          ? 'Shortcut Profile'
          : 'U1 Profile',
        undoFrom: undoFrom,
      });
    },
    [
      totalUndosLeft,
      undoFrom,
      backgroundTime,
      data,
      forShortcut,
      forUndo,
      indexToCompliment,
      logAddComplimentsEvent,
      navigation,
      onCloseComplimentScreen,
      onPressCompliment,
      profileID,
      profileNudgePrompted,
      show2xBlocker,
      startTime,
      isFromAiSearch,
    ]
  );
  const onPressTryNowAiCompliment = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AICompliment,
      eventName: 'Try AI Compliment',
      properties: {
        screen_ab_exp_variant: userType,
        screen_ab_exp_name: 'ai_compliment_variant',
        screen_ab_platform: 'Firebase',
        eligible_for_ai_compliment: true,
      },
    });
    skipProfileForType('AI_COMPLIMENT', data.otherUserProfile.userId);
    handleComplimentPress('PHOTO_DUMP', { index: 0 }, true);
  };

  const openPreviewScreen = (index: number, field: SectionType) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Preview,
      eventName: 'Section clicked',
      properties: {
        section: field,
        from: matchType === 'pending' ? 'PR' : 'SY',
      },
    });
    navigation.navigate('MediaPreviews', {
      otherUserId: otherUserProfile.userId,
      field,
      data: data,
      index,
      matchType: show2xBlocker || variant === 'blue' ? 'schmooze' : 'pending',
      profileNudgePrompted,
      startTime: Math.max(startTime - backgroundTime, 0),
      profileID,
      userProfile: forShortcut ? data : undefined,
      undoProfile: forUndo ? data : undefined,
      isPokeProfile,
      sourceName: profileNudgePrompted
        ? forShortcut
          ? 'Shortcut Profile | Popular Nudge'
          : 'U1 Profile | Popular Nudge'
        : forShortcut
        ? 'Shortcut Profile'
        : 'U1 Profile',
      undoFrom: undoFrom,
      aiSearchProfile: isFromAiSearch ? data : undefined,
    });
  };

  const onTapPovCard = (index: number) => {
    openPreviewScreen(index, 'POV_MEMES');
  };

  const onTapMusicList = (index: number) => {
    openPreviewScreen(index, 'ARTISTS');
  };
  const onTapBingelist = (index: number) => {
    openPreviewScreen(index, 'WATCHLIST');
  };

  const onTapInsights = (index: number) => {
    openPreviewScreen(index, 'USER_MEME_INSIGHTS');
  };

  const onTapPhotos = (index: number) => {
    openPreviewScreen(index, 'PHOTO_DUMP');
  };

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything) {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: { openCompletetionModal: true },
        });
      }
    },
    [navigation]
  );

  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const { isLoading, onAddPhotos } = useQuickPhotoUpload({
    userMedia: userDetails?.userMedia ?? [],
    u1PhotoCount,
  });
  const onAddPhotosQuickly = useCallback(() => {
    if (isAiProfileLifetime) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          openCompletetionModal: true,
        },
      });
    } else {
      if (
        userDetails?.userMedia.filter(
          (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
        ).length === 0
      ) {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: {
            addPhoto: true,
          },
        });
      } else {
        navigation.navigate('Monetization', {
          screen: 'AIPlansScreen',
          params: {
            groupType: 'AI_PROFILE_ASSISTANT',
            isSwipeable: false,
            source: 'Matchrec Success Nudge',
            onSuccess: onSuccessAIPlans,
          },
        });
      }
    }
  }, [
    isAiProfileLifetime,
    navigation,
    onSuccessAIPlans,
    userDetails?.userMedia,
  ]);

  const onTapUgcMemes = (index: number) => {
    openPreviewScreen(index, 'UGC_MEMES');
  };
  const _setPovCardDimensions = useCallback(
    (e: LayoutChangeEvent) => {
      setPovCardDimensions(e.nativeEvent.layout);
    },
    [setPovCardDimensions]
  );

  const isPopularProfile =
    variant !== 'blue' &&
    (otherUserProfile?.popularProfileMeta?.isPopularProfile ?? false);
  const isOracleMatch = data.isOracleMatch ?? false;
  return (
    <ComplimentSectionContext.Provider value={handleComplimentPress}>
      <View style={styles.wrapper}>
        <PaddedWrapper>
          <ProfilePicTile
            activityStatus={otherUserProfile.activityStatus}
            compliment={compliments.length > 0 ? compliments[0] : null}
            crushDetails={inviteYourCrushDetails}
            crushFlow={!!inviteYourCrushDetails}
            isOracleMatch={isOracleMatch}
            isPokeProfile={isPokeProfile}
            isPopularProfile={isPopularProfile}
            isSuperLiked={isSuperliked}
            matchType={matchType}
            name={otherUserProfile.firstName}
            openUgcSheet={openUgcSheet}
            pokeNote={pokeNote}
            scrollPercent={scrollPercent}
            variant={variant}
            mediaDetails={{
              url: otherUserProfile.userMedia[0]?.photoUrl ?? '',
              blurHash: otherUserProfile.userMedia[0]?.contentBlurhash ?? '',
              caption: otherUserProfile.userMedia[0]?.caption,
            }}
            showUGCBadge={
              otherUserProfile.ugcUserData?.type === 'UGC_FEATURED_CREATOR'
            }
            onPressMatchMakerInfo={onPressMatchMakerInfo}
            onPressMatchRec={onPressMatchRec}
            onPressPhoto={() => onTapPhotos(0)}
            onPressPopularTag={onPressPopularTag}
          >
            <BasicUserDetails
              age={getAge(new Date(otherUserProfile.dob)) ?? 0}
              distance={matchDetails.distance}
              gender={otherUserProfile.gender}
              isPokeProfile={isPokeProfile}
              isVerified={otherUserProfile.isProfileVerified}
              name={otherUserProfile.firstName}
              pronouns={otherUserProfile.pronouns}
              showActiveStatus={
                !!otherUserProfile.activityStatus && isPopularProfile
              }
              onClickVerifiedBadge={openVerifiedSheet}
            />
          </ProfilePicTile>
        </PaddedWrapper>
        <BioWidget
          isPokeProfile={isPokeProfile}
          matchType={matchType}
          variant={variant}
          bioPromptResponses={
            otherUserProfile.userBio ? [otherUserProfile.userBio] : []
          }
        />
        <Show when={matchCompatibility.showCard}>
          <View onLayout={_setPovCardDimensions}>
            <HumorMatchCard
              humorScore={`${matchDetails?.humorMatchPercentage ?? 0}`}
              isPokeProfile={isPokeProfile}
              isPovCardVisible={isPovCardVisible}
              matchID={otherUserProfile.userId}
              matchName={otherUserProfile.firstName}
              matchProfilePhoto={otherUserProfile.userMedia[0]?.photoUrl ?? ''}
              matchType={matchType}
              openUgcSheet={openUgcSheet}
              povDetails={matchCompatibility.pov}
              screen={variant == 'blue' ? 'MatchRec' : 'SchmoozedYou'}
              variant={variant}
              version={matchCompatibility.version}
              onSnapToItem={(i) => setIndexToCompliment(i - 1)}
              onTapPreview={onTapPovCard}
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
              isPokeProfile={isPokeProfile}
              profession={profession}
              variant={variant}
            />
          </PaddedWrapper>
        </Show>
        <Show when={otherUserProfile.userMedia.length > 1}>
          <PaddedWrapper>
            <PhotoDumpField
              isPokeProfile={isPokeProfile}
              matchType={matchType}
              otherUserId={otherUserProfile.userId}
              otherUserName={otherUserProfile.firstName}
              ownerName={otherUserProfile.firstName}
              variant={variant}
              data={otherUserProfile.userMedia.slice(1).map((media, index) => ({
                contentBlurhash: media.contentBlurhash,
                photoUrl: media.photoUrl,
                photoId: media.userMediaId,
                caption: media.caption,
                isBlurred: isLocked && index >= photoDumpClearCount,
              }))}
              onAddPhotos={onAddPhotos}
              onAddPhotosQuickly={onAddPhotosQuickly}
              onPressPhoto={(index) => onTapPhotos(index + 1)}
              onSnapToIndex={(i) => setIndexToCompliment(i + 1)}
            />
          </PaddedWrapper>
        </Show>
        <Show when={hasMoreSections}>
          <PaddedWrapper>
            <MoreSectionsField moreSections={moreSections} variant={variant} />
          </PaddedWrapper>
        </Show>
        {(otherUserProfile?.userInterests?.length ?? 0) > 0 ? (
          <PaddedWrapper>
            <InterestsListField
              interests={otherUserProfile.userInterests}
              matchType={matchType}
              variant={variant}
            />
          </PaddedWrapper>
        ) : null}

        <Show
          when={otherUserProfile.ugcUserData.profileUgcMemes.items.length > 0}
        >
          <PaddedWrapper>
            <UgcMemesField
              aiSearchProfile={isFromAiSearch ? data : undefined}
              backgroundTime={backgroundTime}
              data={otherUserProfile.ugcUserData.profileUgcMemes.items}
              flow="match"
              isPokeProfile={isPokeProfile}
              matchType={matchType}
              otherUserId={otherUserProfile.userId}
              ownerName={otherUserProfile.firstName}
              profileID={profileID}
              profileNudgePrompted={profileNudgePrompted}
              show2xBlocker={show2xBlocker}
              startTime={startTime}
              undoFrom={undoFrom}
              userProfile={forShortcut ? data : undefined}
              variant={variant}
              totalCount={
                otherUserProfile.ugcUserData.profileUgcMemes.totalCount
              }
              onTapPreview={onTapUgcMemes}
            />
          </PaddedWrapper>
        </Show>

        {otherUserProfile.bioPromptResponses.length > 0 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={otherUserProfile.bioPromptResponses[0].response}
              index={0}
              isPokeProfile={isPokeProfile}
              matchType={matchType}
              matchUserPic={otherUserProfile.userMedia[0]?.photoUrl ?? ''}
              nudgeHighlightedWords={highlightedWords}
              nudgeMessage={message}
              prompt={otherUserProfile.bioPromptResponses[0].prompt}
              showPromtNudge={showNudge}
              variant={variant}
            />
          </PaddedWrapper>
        ) : null}
        <Show when={getHasData(otherUserProfile.watchlist)}>
          <PaddedWrapper>
            <BingeListField
              data={otherUserProfile.watchlist}
              isPokeProfile={isPokeProfile}
              matchType={matchType}
              ownerName={otherUserProfile.firstName}
              variant={variant}
              onTapPreview={onTapBingelist}
            />
          </PaddedWrapper>
        </Show>
        {otherUserProfile.bioPromptResponses.length > 1 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={otherUserProfile.bioPromptResponses[1].response}
              index={1}
              isPokeProfile={isPokeProfile}
              matchType={matchType}
              prompt={otherUserProfile.bioPromptResponses[1].prompt}
              variant={variant}
            />
          </PaddedWrapper>
        ) : null}
        {otherUserProfile.userMemeInsights.length > 0 ? (
          <PaddedWrapper>
            <PersonalityInsightsField
              data={otherUserProfile.userMemeInsights}
              matchType={matchType}
              variant={variant}
              onTapPreview={onTapInsights}
            />
          </PaddedWrapper>
        ) : null}
        <Show when={getHasData(otherUserProfile.artists)}>
          <PaddedWrapper>
            <MusicListField
              data={otherUserProfile.artists}
              isPokeProfile={isPokeProfile}
              matchType={matchType}
              ownerName={otherUserProfile.firstName}
              variant={variant}
              onTapPreview={onTapMusicList}
            />
          </PaddedWrapper>
        </Show>

        <Show when={!!matchDetails.locationText}>
          <PaddedWrapper>
            <LocationField
              hometown={otherUserProfile.hometown}
              isUsingTravelPass={matchDetails.isUsingTravelPass}
              location={matchDetails.locationText}
              travelPassLocation={otherUserProfile.matchCity}
              userName={otherUserProfile.firstName}
              variant={variant}
              onTryTravelPass={onTryTravelPass}
            />
          </PaddedWrapper>
        </Show>
        {showAICompliment && !isPokeProfile ? (
          <AiIComplimentView
            gender={otherUserProfile.gender}
            name={otherUserProfile.firstName}
            onPressTryNow={onPressTryNowAiCompliment}
          />
        ) : null}
        {!isPokeProfile && (
          <View onLayout={(e) => setActionButtonY(e.nativeEvent.layout.y)}>
            <ActionSection
              matchType={matchType}
              show2xBlocker={show2xBlocker}
              showClose={forUndo}
              variant={variant}
              onClosePress={onClosePress}
              onReportPress={onReportPress}
              onSchmooze={schmoozeMatch}
              onSnooze={snoozeMatch}
              onSuperVibe={superVibeMatch}
            />
          </View>
        )}
      </View>
      <BottomSheet ref={aiComplimentGuideSheetRef}>
        <AiComplimentNudgeSheet
          name={data?.otherUserProfile?.firstName ?? ''}
          onTapUseAiCompliment={onTapUseAiCompliment}
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </ComplimentSectionContext.Provider>
  );
};

export default CardContent;

export const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: dimensions[5] }}>{children}</View>;
};
