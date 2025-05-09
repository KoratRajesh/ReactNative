import {
  BasicUserDetails,
  ProfilePicTile,
} from '@navigation/flows/PostOnboarding/components';
import {
  BingeListField,
  HumorMatchCard,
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
import { PrimaryButton, ScrollIndicator, Show } from '@components';
import {
  useOtherUserDetailsQuery,
  usePromptNudge,
  useScrollPercent,
} from '@hooks';

import Animated from 'react-native-reanimated';
import AnimatedLottieView from 'lottie-react-native';
import { View, Animated as RNAnimated } from 'react-native';
import { dimensions } from '@foundation';
import { getAge } from '@utils';
import styles from './styles';
import { useEffect, useMemo, useRef, useState } from 'react';
import TapLikeInfoView from '../TapLikeInfoView';
import LikeThumbButton from '../LikeThumbButton';

const Card = ({ userId }: CardWithDataProps) => {
  const { data } = useOtherUserDetailsQuery({ userId });
  // useScreenCapture();

  return (
    <Show
      when={!!data}
      fallback={
        <View style={styles.lottieView}>
          <AnimatedLottieView
            autoPlay
            loop
            cacheComposition={false}
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      }
    >
      <CardContent userData={data!} />
    </Show>
  );
};

const CardContent = ({ userData }: Props) => {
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
  const [showSubmit, setShowSubmit] = useState(false);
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
    occupationalStatus: otherUserProfile.occupationalStatus,
  };
  const moreSections = {
    datingIntentions: otherUserProfile.datingIntentions,
    height: otherUserProfile.height,
    drinkingHabit: otherUserProfile.drinkingHabit,
  };
  const hasValueNotUndefined = (
    obj: Record<string, string | undefined>
  ): boolean => Object.values(obj).some((value) => value != null);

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
  const hasMoreSections = hasValueNotUndefined(moreSections);

  useEffect(() => {
    RNAnimated.timing(slideAnim, {
      toValue: showSubmit ? 0 : 100,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showSubmit, slideAnim]);

  const onPressSubmit = () => {
    console.log('====> ');
  };

  return isBFF ? (
    <View style={styles.wrapper}>
      <PaddedWrapper>
        <ProfilePicTile
          compliment={null}
          isSuperLiked={false}
          name={otherUserProfile.firstName}
          variant={variant}
          mediaDetails={{
            url: otherUserProfile.userMedia[0].photoUrl ?? '',
            blurHash: otherUserProfile.userMedia[0].contentBlurhash ?? '',
          }}
          showUGCBadge={
            otherUserProfile.ugcUserData.type === 'UGC_FEATURED_CREATOR'
          }
        >
          {/* give dummy values later */}
          <BasicUserDetails
            age={getAge(new Date(otherUserProfile.dob)) ?? 0}
            isVerified={otherUserProfile.isProfileVerified}
            name={otherUserProfile.firstName}
            pronouns={otherUserProfile.pronouns}
          />
        </ProfilePicTile>
      </PaddedWrapper>
    </View>
  ) : (
    <View style={styles.wrapper}>
      <TapLikeInfoView name="Raj" />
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
                onTapLike={() => {
                  setShowSubmit(!showSubmit);
                }}
              />
            }
            mediaDetails={{
              url: otherUserProfile.userMedia[0].photoUrl ?? '',
              blurHash: otherUserProfile.userMedia[0].contentBlurhash ?? '',
            }}
          >
            {/* give dummy values later */}
            <BasicUserDetails
              age={getAge(new Date(otherUserProfile.dob)) ?? 0}
              isVerified={otherUserProfile.isProfileVerified}
              name={otherUserProfile.firstName}
              pronouns={otherUserProfile.pronouns}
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
              matchProfilePhoto={otherUserProfile.userMedia[0].photoUrl ?? ''}
              povDetails={matchCompatibility.pov}
              screen="MatchProfile"
              variant={variant}
              version={matchCompatibility.version}
              likeSectionButton={
                <LikeThumbButton
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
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
              likeSectionButton={
                <LikeThumbButton
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
                  }}
                />
              }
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
              }))}
              likeSectionButton={
                <LikeThumbButton
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
                  }}
                />
              }
            />
          </PaddedWrapper>
        </Show>

        <Show when={hasMoreSections}>
          <PaddedWrapper>
            <MoreSectionsField
              moreSections={moreSections}
              variant={variant}
              likeSectionMButton={
                <LikeThumbButton
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
                  }}
                />
              }
              likeSectionSButton={
                <LikeThumbButton
                  size="sm"
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
                  }}
                />
              }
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
              likeSectionButton={
                <LikeThumbButton
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
                  }}
                />
              }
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
              likeSectionButton={
                <LikeThumbButton
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
                  }}
                />
              }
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
              nudgeHighlightedWords={highlightedWords}
              nudgeMessage={message}
              prompt={otherUserProfile.bioPromptResponses[0].prompt}
              showPromtNudge={showNudge}
              variant={variant}
              likeSectionButton={
                <LikeThumbButton
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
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
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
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
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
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
                  onTapLike={() => {
                    setShowSubmit(!showSubmit);
                  }}
                />
              }
            />
          </PaddedWrapper>
        ) : null}

        {/* Location */}
        <PaddedWrapper>
          <LocationField
            hometown={otherUserProfile.hometown}
            variant={variant}
            likeSectionButton={
              <LikeThumbButton
                onTapLike={() => {
                  setShowSubmit(!showSubmit);
                }}
              />
            }
          />
        </PaddedWrapper>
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
