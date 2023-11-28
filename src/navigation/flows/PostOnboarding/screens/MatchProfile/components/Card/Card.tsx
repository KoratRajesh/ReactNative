import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ScrollIndicator, Show } from '@components';

import { useOtherUserDetailsQuery, useScrollPercent } from '@hooks';

import { getAge } from '@utils';
import { getHasData } from '../../utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { CardWithDataProps, Props } from './types';
import {
  BingeListField,
  HumorMatchCard,
  LocationField,
  MoreSectionsField,
  MusicListField,
  PhotoDumpField,
  ProfessionField,
  PromptAnswerField,
} from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import {
  BasicUserDetails,
  ProfilePicTile,
} from '@navigation/flows/PostOnboarding/components';
import AnimatedLottieView from 'lottie-react-native';

const Card = ({ userId }: CardWithDataProps) => {
  const { data } = useOtherUserDetailsQuery({ userId });

  return (
    <Show
      when={!!data}
      fallback={
        <View style={styles.lottieView}>
          <AnimatedLottieView
            autoPlay
            loop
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

  const profession = {
    Work: otherUserProfile.work,
    College: otherUserProfile.school,
    Languages: otherUserProfile.languages?.join(', '),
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
  ): boolean => {
    return Object.values(obj).some((value) => value !== undefined);
  };
  const hasMoreSections = hasValueNotUndefined(moreSections);
  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        contentContainerStyle={{ gap: dimensions[9] }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.card}
        onScroll={updateScrollPercent}
      >
        <ProfilePicTile
          compliment={null}
          isSuperLiked={false}
          url={otherUserProfile.userMedia[0].photoUrl ?? ''}
          variant="blue"
          openUgcSheet={() => {
            console.log('open ugc sheet');
          }}
          showUGCBadge={
            otherUserProfile.ugcUserData.type === 'UGC_FEATURED_CREATOR'
          }
        >
          {/* give dummy values later */}
          <BasicUserDetails
            age={getAge(new Date(otherUserProfile.dob))}
            isVerified={otherUserProfile.isProfileVerified}
            name={otherUserProfile.firstName}
            pronouns={otherUserProfile.pronouns}
          />
        </ProfilePicTile>

        {/* TODO: Add "X factor card" card, give dummy values later */}
        <Show when={matchCompatibility.showCard}>
          <HumorMatchCard
            humorScore={matchDetails.humorMatchPercentage.toString()}
            matchID={otherUserProfile.userId}
            matchName={otherUserProfile.firstName}
            matchProfilePhoto={otherUserProfile.userMedia[0].photoUrl ?? ''}
            povDetails={matchCompatibility.pov}
            screen="MatchProfile"
            showRive={false}
            variant={variant}
            openUgcSheet={() => {
              console.log('open ugc sheet');
            }}
            povAnimationComplete={() => {
              console.log('pov animation complete');
            }}
            setShowRive={() => {
              console.log('set show rive');
            }}
            onSnapToItem={(number) => {
              console.log(number);
            }}
          />
        </Show>

        <Show when={!!profession.Work || !!profession.College}>
          <ProfessionField profession={profession} variant={variant} />
        </Show>

        {/* Photo Dump */}
        <Show when={otherUserProfile.userMedia.length > 1}>
          <PhotoDumpField
            data={otherUserProfile.userMedia.slice(1)}
            otherUserId={otherUserProfile.userId}
            ownerName={otherUserProfile.firstName}
            variant="blue"
          />
        </Show>

        <Show when={hasMoreSections}>
          <MoreSectionsField moreSections={moreSections} variant={'blue'} />
        </Show>
        {/* Bio & Prompt */}

        <Show when={otherUserProfile.bioPromptResponses.length > 0}>
          <PromptAnswerField
            answer={otherUserProfile.bioPromptResponses[0].response}
            prompt={otherUserProfile.bioPromptResponses[0].prompt}
            variant={variant}
          />
        </Show>
        {/* Watchlist */}
        <Show when={getHasData(otherUserProfile.watchlist)}>
          <BingeListField
            data={otherUserProfile.watchlist}
            ownerName={otherUserProfile.firstName}
            variant="blue"
          />
        </Show>

        {/* Music List */}
        <Show when={getHasData(otherUserProfile.artists)}>
          <MusicListField
            data={otherUserProfile.artists}
            ownerName={otherUserProfile.firstName}
            variant={variant}
          />
        </Show>

        <Show when={otherUserProfile.bioPromptResponses.length > 1}>
          <PromptAnswerField
            answer={otherUserProfile.bioPromptResponses[1].response}
            prompt={otherUserProfile.bioPromptResponses[1].prompt}
            variant={variant}
          />
        </Show>

        {/* Location */}
        <LocationField
          hometown={otherUserProfile.hometown}
          location={matchDetails.locationText}
          variant={variant}
        />
      </Animated.ScrollView>

      <View style={styles.indicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
    </View>
  );
};

export default Card;
