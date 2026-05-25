import { ScrollIndicator, Show } from '@components';
import {
  useOtherUserDetailsQuery,
  usePromptNudge,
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
import type { CardWithDataProps, Props } from './types';

import { SectionType } from '@api/v1';
import { dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { ReplyOnSectionContext } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/CardContent/CardContent';
import { useNavigation } from '@react-navigation/native';
import { getAge } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import { JSX, useCallback, useContext, useMemo, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { MatchSuggestionScreenNavigationProp } from '../../../MatchRec/types';
import { getHasData } from '../../utils';
import styles from './styles';
import { BioWidget } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/CardContent/Components';

const Card = ({
  userId,
  paddingBottom,
  showReplyButton = false,
}: CardWithDataProps) => {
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
      <CardContent
        paddingBottom={paddingBottom}
        showReplyButton={showReplyButton}
        userData={data!}
      />
    </Show>
  );
};

const CardContent = ({
  userData,
  paddingBottom,
  showReplyButton = false,
}: Props) => {
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const { matchDetails, otherUserProfile, matchCompatibility } = userData;
  const [isPovCardVisible, setIsPovCardVisible] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [povCardDimensions, setPovCardDimensions] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const { scrollPercent, updateScrollPercent } = useScrollPercent({
    onUpdate: (percent, _, offsetY) => {
      if (povCardDimensions.height === 0) return;

      const notVisible = povCardDimensions.y + povCardDimensions.height * 0.7;
      const minHeight = povCardDimensions.height * 0.65;
      const shouldBeVisible =
        offsetY <= notVisible &&
        contentHeight + offsetY > minHeight + povCardDimensions.y;

      if (shouldBeVisible !== isPovCardVisible) {
        setIsPovCardVisible(shouldBeVisible);
      }
    },
  });
  const variant: 'blue' | 'green' = useMemo(() => 'blue', []);
  const isBFF = useMemo(() => matchDetails.isBffMatch, [matchDetails]);
  const profession = useMemo(
    () => ({
      Work: otherUserProfile.work,
      College: otherUserProfile.school,
      'Languages I know': otherUserProfile.languages?.join(', '),
      occupationalStatus: otherUserProfile.occupationalStatus,
    }),
    [otherUserProfile]
  );
  const moreSections = useMemo(
    () => ({
      religiousBelief: otherUserProfile.religiousBelief,
      height: otherUserProfile.height,
      drinkingHabit: otherUserProfile.drinkingHabit,
      smokingHabit: otherUserProfile.smokingHabit,
      sunsign: otherUserProfile.sunsign,
      datingIntentions: otherUserProfile.datingIntentions,
    }),
    [otherUserProfile]
  );
  const hasValueNotUndefined = useMemo(
    () =>
      (obj: Record<string, string | undefined>): boolean =>
        Object.values(obj).some((value) => value != null),
    []
  );

  const hasMoreSections = hasValueNotUndefined(moreSections);
  const _setPovCardDimensions = useCallback(
    (e: LayoutChangeEvent) => {
      (povCardDimensions.height !== e.nativeEvent.layout.height ||
        povCardDimensions.y !== e.nativeEvent.layout.y) &&
        setPovCardDimensions(e.nativeEvent.layout);
    },
    [povCardDimensions.height, povCardDimensions.y]
  );

  const _setContentHeight = useCallback((e: LayoutChangeEvent) => {
    e.nativeEvent.layout.height !== contentHeight &&
      setContentHeight(e.nativeEvent.layout.height);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReplyPress = useContext(ReplyOnSectionContext);
  const onPressSendReply = (meta: ProfileSectionReplyMeta) => {
    handleReplyPress(meta);
  };

  const openPreviewScreen = (index: number, field: SectionType) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Preview,
      eventName: 'Section clicked',
      properties: {
        section: field,
        from: 'SY',
      },
    });
    navigation.navigate('MediaPreviews', {
      otherUserId: otherUserProfile.userId,
      field,
      data: userData,
      index,
      matchType: 'schmooze',
      startTime: 0,
      showSendMessage: showReplyButton,
      onPressSendReply: onPressSendReply,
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

  const onTapUgcMemes = (index: number) => {
    openPreviewScreen(index, 'UGC_MEMES');
  };
  const { getDynamicMessage, shouldShowPromptNudge } = usePromptNudge({
    beforeMatch: false,
  });
  const showNudge = useMemo(
    () => shouldShowPromptNudge(otherUserProfile),
    [otherUserProfile, shouldShowPromptNudge]
  );
  const { message, highlightedWords } = useMemo(
    () => getDynamicMessage(),
    [getDynamicMessage]
  );

  /*
  const openPreviewScreen = useCallback(() => {
    const index = 0,
      field = 'POV_MEMES';
    navigation.navigate('MediaPreviews', {
      otherUserId: otherUserProfile.userId,
      field,
      data: userData,
      index,
      matchType: 'schmooze',
      profileNudgePrompted: false,
      profileID: undefined,
      userProfile: undefined,
    });
  }, [navigation, otherUserProfile.userId, userData]);
  const onPressPhoto = useCallback(() => {
    const index = 0,
      field = 'PHOTO_DUMP';
    navigation.navigate('MediaPreviews', {
      otherUserId: otherUserProfile.userId,
      field,
      data: userData,
      index,
      matchType: 'schmooze',
      profileNudgePrompted: false,
      profileID: undefined,
      userProfile: undefined,
    });
  }, [navigation, otherUserProfile.userId, userData]);
  */
  return isBFF ? (
    <View style={styles.wrapper}>
      <PaddedWrapper>
        <ProfilePicTile
          compliment={null}
          isSuperLiked={false}
          name={otherUserProfile.firstName}
          showReplyButton={showReplyButton}
          variant="blue"
          mediaDetails={{
            url: otherUserProfile.userMedia[0]?.photoUrl ?? '',
            blurHash: otherUserProfile.userMedia[0]?.contentBlurhash ?? '',
          }}
          showUGCBadge={
            otherUserProfile.ugcUserData?.type === 'UGC_FEATURED_CREATOR'
          }
          onPressPhoto={() => onTapPhotos(0)}
        >
          {/* give dummy values later */}
          <BasicUserDetails
            age={getAge(new Date(otherUserProfile.dob)) ?? 0}
            gender={otherUserProfile.gender}
            isVerified={otherUserProfile.isProfileVerified}
            name={otherUserProfile.firstName}
            pronouns={otherUserProfile.pronouns}
            showActiveStatus={!!otherUserProfile.activityStatus}
          />
        </ProfilePicTile>
      </PaddedWrapper>
    </View>
  ) : (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.card}
        contentContainerStyle={{
          gap: dimensions[9],
          paddingBottom: paddingBottom || dimensions[5],
        }}
        onLayout={_setContentHeight}
        onScroll={updateScrollPercent}
      >
        <PaddedWrapper>
          <ProfilePicTile
            compliment={null}
            isSuperLiked={false}
            name={otherUserProfile.firstName}
            showReplyButton={showReplyButton}
            variant="blue"
            mediaDetails={{
              url: otherUserProfile.userMedia[0]?.photoUrl ?? '',
              blurHash: otherUserProfile.userMedia[0]?.contentBlurhash ?? '',
              photoId: otherUserProfile.userMedia[0]?.userMediaId,
              caption: otherUserProfile.userMedia[0]?.caption,
            }}
            showUGCBadge={
              otherUserProfile.ugcUserData?.type === 'UGC_FEATURED_CREATOR'
            }
            onPressPhoto={() => onTapPhotos(0)}
          >
            <BasicUserDetails
              age={getAge(new Date(otherUserProfile.dob)) ?? 0}
              gender={otherUserProfile.gender}
              isVerified={otherUserProfile.isProfileVerified}
              name={otherUserProfile.firstName}
              pronouns={otherUserProfile.pronouns}
              showActiveStatus={!!otherUserProfile.activityStatus}
            />
          </ProfilePicTile>
        </PaddedWrapper>
        <Show when={!!otherUserProfile.userBio}>
          <BioWidget
            isShowReplyButton
            bioPromptResponses={[otherUserProfile.userBio!]}
            isPokeProfile={false}
            matchType={'schmooze'}
            variant={'blue'}
          />
        </Show>
        {/* TODO: Add "X factor card" card, give dummy values later */}
        <Show when={matchCompatibility.showCard}>
          <View onLayout={_setPovCardDimensions}>
            <HumorMatchCard
              humorScore={`${matchDetails?.humorMatchPercentage ?? 0}`}
              isPovCardVisible={isPovCardVisible}
              matchID={otherUserProfile.userId}
              matchName={otherUserProfile.firstName}
              matchProfilePhoto={otherUserProfile.userMedia[0]?.photoUrl ?? ''}
              povDetails={matchCompatibility.pov}
              screen="MatchProfile"
              showReplyButton={showReplyButton}
              variant={variant}
              version={matchCompatibility.version}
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
            <ProfessionField profession={profession} variant={variant} />
          </PaddedWrapper>
        </Show>

        {/* Photo Dump */}
        <Show when={otherUserProfile.userMedia.length > 1}>
          <PaddedWrapper>
            <PhotoDumpField
              otherUserId={otherUserProfile.userId}
              otherUserName={otherUserProfile.firstName}
              ownerName={otherUserProfile.firstName}
              showReplyButton={showReplyButton}
              variant="blue"
              data={otherUserProfile.userMedia.slice(1).map((item) => ({
                contentBlurhash: item.contentBlurhash,
                photoUrl: item.photoUrl,
                photoId: item.userMediaId,
                caption: item?.caption,
              }))}
              onPressPhoto={(index) => onTapPhotos(index + 1)}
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
              matchType={'schmooze'}
              showReplyButton={showReplyButton}
              variant={variant}
            />
          </PaddedWrapper>
        ) : null}

        {otherUserProfile.bioPromptResponses.length > 1 ? (
          <PaddedWrapper>
            <PromptAnswerField
              index={1}
              showReplyButton={showReplyButton}
              variant={variant}
              answer={
                otherUserProfile.bioPromptResponses.find(
                  (p) => p.prompt?.toLowerCase() !== 'bio'
                )?.response || ''
              }
              prompt={
                otherUserProfile.bioPromptResponses.find(
                  (p) => p.prompt?.toLowerCase() !== 'bio'
                )?.prompt || ''
              }
            />
          </PaddedWrapper>
        ) : null}
        <Show when={getHasData(otherUserProfile.watchlist)}>
          <PaddedWrapper>
            <BingeListField
              data={otherUserProfile.watchlist}
              ownerName={otherUserProfile.firstName}
              showReplyButton={showReplyButton}
              variant="blue"
              onTapPreview={onTapBingelist}
            />
          </PaddedWrapper>
        </Show>

        {otherUserProfile.userMemeInsights.length > 0 ? (
          <PaddedWrapper>
            <PersonalityInsightsField
              data={otherUserProfile.userMemeInsights}
              matchType={'schmooze'}
              showReplyButton={showReplyButton}
              variant={variant}
              onTapPreview={onTapInsights}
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
              showReplyButton={showReplyButton}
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
              nudgeHighlightedWords={highlightedWords}
              nudgeMessage={message}
              prompt={otherUserProfile.bioPromptResponses[0].prompt}
              showPromtNudge={showNudge}
              showReplyButton={showReplyButton}
              variant={variant}
            />
          </PaddedWrapper>
        ) : null}
        {/* Watchlist */}
        <Show when={getHasData(otherUserProfile.artists)}>
          <PaddedWrapper>
            <MusicListField
              data={otherUserProfile.artists}
              ownerName={otherUserProfile.firstName}
              showReplyButton={showReplyButton}
              variant={variant}
              onTapPreview={onTapMusicList}
            />
          </PaddedWrapper>
        </Show>

        {/* Location */}
        <PaddedWrapper>
          <LocationField
            hometown={otherUserProfile.hometown}
            location={matchDetails.locationText}
            variant={variant}
          />
        </PaddedWrapper>
      </Animated.ScrollView>

      <View style={styles.indicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
    </View>
  );
};

export default Card;

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: dimensions[5] }}>{children}</View>;
};
