import { View } from 'react-native';

import {
  BingeListField,
  HumorMatchCard,
  LocationField,
  MemesField,
  MusicListField,
  PhotoDumpField,
  ProfessionField,
  PromptAnswerField,
} from '../Fields';
import ProfilePicTile from '../../../ProfilePicTile';
import BasicUserDetails from '../../../BasicUserDetails';
import { Show } from '@components';

import { getAge } from '@utils';

import styles from './styles';

import type { Props } from './types';
import ActionSection from '../ActionSection';

const getHasData = (field?: string | Array<unknown>) => {
  return !!field && field.length > 0;
};

const CardContent = ({
  data,
  variant,
  schmoozeMatch,
  snoozeMatch,
  setShowRive,
  showRive,
  povAnimationComplete,
  openUgcSheet,
}: // scrollPercent,
Props) => {
  const { matchDetails, otherUserProfile, matchCompatibility } = data;

  const profession = {
    Work: otherUserProfile.work,
    College: otherUserProfile.school,
  };

  return (
    <View style={styles.wrapper}>
      <ProfilePicTile
        openUgcSheet={openUgcSheet}
        url={otherUserProfile.userMedia[0].photoUrl ?? ''}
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
        openUgcSheet={openUgcSheet}
        povAnimationComplete={povAnimationComplete}
        povDetails={matchCompatibility.pov}
        setShowRive={setShowRive}
        showRive={showRive}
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
          answer={otherUserProfile.bio!}
          prompt={otherUserProfile.prompt!}
          variant={variant}
        />
      </Show>

      {/* Memes */}
      <Show when={getHasData(otherUserProfile.memes)}>
        <MemesField
          data={otherUserProfile.memes}
          otherUserId={otherUserProfile.userId}
          ownerName={otherUserProfile.firstName}
        />
      </Show>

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
      <ActionSection onSchmooze={schmoozeMatch} onSnooze={snoozeMatch} />
    </View>
  );
};

export default CardContent;
