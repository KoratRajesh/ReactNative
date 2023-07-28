import { View } from 'react-native';

import {
  BingeListField,
  HumorMatchCard,
  LocationField,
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
  // scrollToComponent,
  setOffsetsState,
}: // scrollPercent,
Props) => {
  const { matchDetails, otherUserProfile, matchCompatibility } = data;

  const profession = {
    Work: otherUserProfile.work,
    College: otherUserProfile.school,
  };

  return (
    <View style={styles.wrapper}>
      <View
        onLayout={(event) => {
          const { height, y } = event.nativeEvent.layout;
          setOffsetsState('profilePic', { height, y });
        }}
      >
        <ProfilePicTile
          openUgcSheet={openUgcSheet}
          url={otherUserProfile.userMedia[0].photoUrl ?? ''}
          showUGCBadge={
            otherUserProfile.ugcUserData.type === 'UGC_FEATURED_CREATOR'
          }
        >
          <BasicUserDetails
            age={getAge(new Date(otherUserProfile.dob))}
            name={otherUserProfile.firstName}
            pronouns={otherUserProfile.pronouns}
          />
        </ProfilePicTile>
      </View>

      <View
        onLayout={(event) => {
          const { height, y } = event.nativeEvent.layout;
          setOffsetsState('humorMatchCard', { height, y });
        }}
      >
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
      </View>

      <Show when={!!profession.Work || !!profession.College}>
        <View
          onLayout={(event) => {
            const { height, y } = event.nativeEvent.layout;
            setOffsetsState('profession', { height, y });
          }}
        >
          <ProfessionField profession={profession} variant={variant} />
        </View>
      </Show>

      {/* Profession Section  */}

      {/* Photo Dump */}
      <Show when={otherUserProfile.userMedia.length > 1}>
        <View
          onLayout={(event) => {
            const { height, y } = event.nativeEvent.layout;
            setOffsetsState('photoDump', { height, y });
          }}
        >
          <PhotoDumpField
            data={otherUserProfile.userMedia.slice(1)}
            otherUserId={otherUserProfile.userId}
            ownerName={otherUserProfile.firstName}
          />
        </View>
      </Show>

      {/* Bio & Prompt */}
      <Show
        when={
          getHasData(otherUserProfile.bio) &&
          getHasData(otherUserProfile.prompt)
        }
      >
        <View
          onLayout={(event) => {
            const { height, y } = event.nativeEvent.layout;
            setOffsetsState('prompts', { height, y });
          }}
        >
          <PromptAnswerField
            answer={otherUserProfile.bio!}
            prompt={otherUserProfile.prompt!}
            variant={variant}
          />
        </View>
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
        <View
          onLayout={(event) => {
            const { height, y } = event.nativeEvent.layout;
            setOffsetsState('watchList', { height, y });
          }}
        >
          <BingeListField
            data={otherUserProfile.watchlist}
            ownerName={otherUserProfile.firstName}
          />
        </View>
      </Show>

      {/* Music List */}
      <Show when={getHasData(otherUserProfile.artists)}>
        <View
          onLayout={(event) => {
            const { height, y } = event.nativeEvent.layout;
            setOffsetsState('musicList', { height, y });
          }}
        >
          <MusicListField
            data={otherUserProfile.artists}
            ownerName={otherUserProfile.firstName}
            variant={variant}
          />
        </View>
      </Show>

      {/* Location */}
      <View
        onLayout={(event) => {
          const { height, y } = event.nativeEvent.layout;

          setOffsetsState('location', { height, y });
        }}
      >
        <LocationField location={matchDetails.locationText} variant={variant} />
      </View>
      <ActionSection onSchmooze={schmoozeMatch} onSnooze={snoozeMatch} />
    </View>
  );
};

export default CardContent;
