import {
  BasicUserDetails,
  ProfilePicTile,
} from '@navigation/flows/PostOnboarding/components';
import {
  BingeListField,
  FeaturedCreatorField,
  HumorMatchCard,
  LocationField,
  MoreSectionsField,
  MusicListField,
  PhotoDumpField,
  ProfessionField,
  PromptAnswerField,
  UgcMemesField,
} from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import type { CardWithDataProps, Props } from './types';
import { ScrollIndicator, Show } from '@components';
import {
  useOtherUserDetailsQuery,
  usePromptNudge,
  useScrollPercent,
} from '@hooks';

import Animated from 'react-native-reanimated';
import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import { getAge } from '@utils';
import { getHasData } from '../../utils';
import styles from './styles';
import { useMemo } from 'react';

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
  const { scrollPercent, updateScrollPercent } = useScrollPercent();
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
    religiousBelief: otherUserProfile.religiousBelief,
    height: otherUserProfile.height,
    drinkingHabit: otherUserProfile.drinkingHabit,
    smokingHabit: otherUserProfile.smokingHabit,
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
  return isBFF ? (
    <View style={styles.wrapper}>
      <PaddedWrapper>
        <ProfilePicTile
          compliment={null}
          isSuperLiked={false}
          name={otherUserProfile.firstName}
          variant="blue"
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
      <Animated.ScrollView
        contentContainerStyle={{ gap: dimensions[9] }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.card}
        onScroll={updateScrollPercent}
      >
        <PaddedWrapper>
          <ProfilePicTile
            activityStatus={otherUserProfile.activityStatus}
            compliment={null}
            isSuperLiked={false}
            name={otherUserProfile.firstName}
            variant="blue"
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

        {/* TODO: Add "X factor card" card, give dummy values later */}
        <Show when={matchCompatibility.showCard}>
          <PaddedWrapper>
            <HumorMatchCard
              humorScore={matchDetails.humorMatchPercentage.toString()}
              matchID={otherUserProfile.userId}
              matchName={otherUserProfile.firstName}
              matchProfilePhoto={otherUserProfile.userMedia[0].photoUrl ?? ''}
              povDetails={matchCompatibility.pov}
              screen="MatchProfile"
              variant={variant}
              version={matchCompatibility.version}
            />
          </PaddedWrapper>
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

        <PaddedWrapper>
          <FeaturedCreatorField variant="blue" />
        </PaddedWrapper>

        {/* Photo Dump */}
        <Show when={otherUserProfile.userMedia.length > 1}>
          <PaddedWrapper>
            <PhotoDumpField
              otherUserId={otherUserProfile.userId}
              ownerName={otherUserProfile.firstName}
              variant="blue"
              data={otherUserProfile.userMedia.slice(1).map((item) => ({
                contentBlurhash: item.contentBlurhash,
                photoUrl: item.photoUrl,
              }))}
            />
          </PaddedWrapper>
        </Show>

        <Show when={hasMoreSections}>
          <PaddedWrapper>
            <MoreSectionsField moreSections={moreSections} variant={variant} />
          </PaddedWrapper>
        </Show>
        {/* Bio & Prompt */}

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
            />
          </PaddedWrapper>
        ) : null}
        {/* Watchlist */}
        <Show when={getHasData(otherUserProfile.watchlist)}>
          <PaddedWrapper>
            <BingeListField
              data={otherUserProfile.watchlist}
              ownerName={otherUserProfile.firstName}
              variant="blue"
            />
          </PaddedWrapper>
        </Show>

        {/* Music List */}
        <Show when={getHasData(otherUserProfile.artists)}>
          <PaddedWrapper>
            <MusicListField
              data={otherUserProfile.artists}
              ownerName={otherUserProfile.firstName}
              variant={variant}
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
            />
          </PaddedWrapper>
        ) : null}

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
