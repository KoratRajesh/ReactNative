import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import {
  BingeListField,
  HumorMatchCard,
  LocationField,
  MusicListField,
  PhotoDumpField,
  ProfessionField,
  PromptAnswerField,
} from '../Fields';
import { ScrollIndicator, Show } from '@components';
import { BasicUserDetails, ProfilePicTile } from '../../../../components';

import { useOtherUserDetailsQuery, useScrollPercent } from '@hooks';

import { getAge } from '@utils';
import { getHasData } from '../../utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { CardWithDataProps, Props } from './types';

const Card = ({ userId }: CardWithDataProps) => {
  const { data } = useOtherUserDetailsQuery({ userId });

  // TODO: Handle loading mechanism (spinner, shimmer, etc)
  return (
    <Show when={!!data}>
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
  };

  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        contentContainerStyle={{ gap: dimensions[4] }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.card}
        onScroll={updateScrollPercent}
      >
        <ProfilePicTile
          compliment={null}
          isSuperLiked={false}
          url={otherUserProfile.userMedia[0].photoUrl ?? ''}
          openUgcSheet={() => {
            console.log('open ugc sheet');
          }}
          showUGCBadge={
            otherUserProfile.ugcUserData.type === 'UGC_FEATURED_CREATOR'
          }
        >
          <BasicUserDetails
            age={getAge(new Date(otherUserProfile.dob))}
            isVerified={otherUserProfile.isProfileVerified}
            name={otherUserProfile.firstName}
            pronouns={otherUserProfile.pronouns}
          />
        </ProfilePicTile>

        {/* TODO: Add "X factor card" card */}
        <HumorMatchCard
          humorScore={matchDetails.humorMatchPercentage}
          matchID={otherUserProfile.userId}
          matchName={otherUserProfile.firstName}
          matchProfilePhoto={otherUserProfile.userMedia[0].photoUrl ?? ''}
          povDetails={matchCompatibility.pov}
          variant={variant}
        />

        <Show when={!!profession.Work || !!profession.College}>
          <ProfessionField profession={profession} variant={variant} />
        </Show>

        {/* Profession Section  */}

        {/* Photo Dump */}
        <Show when={otherUserProfile.userMedia.length > 1}>
          <PhotoDumpField
            data={otherUserProfile.userMedia.slice(1)}
            otherUserId={otherUserProfile.userId}
            ownerName={otherUserProfile.firstName}
          />
        </Show>

        {/* Bio & Prompt */}
        <Show
          when={
            getHasData(otherUserProfile.bio) &&
            getHasData(otherUserProfile.prompt)
          }
        >
          <PromptAnswerField
            answer={otherUserProfile.bio}
            prompt={otherUserProfile.prompt}
            variant={variant}
          />
        </Show>

        {/* Memes */}
        {/* <Show when={getHasData(otherUserProfile.memes)}>
          <MemesField
            data={otherUserProfile.memes}
            otherUserId={otherUserProfile.userId}
            ownerName={otherUserProfile.firstName}
          />
        </Show> */}

        {/* Watchlist */}
        <Show when={getHasData(otherUserProfile.watchlist)}>
          <BingeListField
            data={otherUserProfile.watchlist}
            ownerName={otherUserProfile.firstName}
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

        {/* Location */}
        <LocationField location={matchDetails.locationText} variant={variant} />
      </Animated.ScrollView>

      <View style={styles.indicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
    </View>
  );
};

export default Card;
