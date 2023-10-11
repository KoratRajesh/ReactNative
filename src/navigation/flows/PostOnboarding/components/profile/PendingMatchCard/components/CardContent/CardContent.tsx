import { Modal, View } from 'react-native';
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
import { InViewPort, Show } from '@components';

import { getAge } from '@utils';

import styles from './styles';

import type { Props } from './types';
import ActionSection from '../ActionSection';
import { useState } from 'react';
// import { Compliment } from '@types';
import { SectionType } from '../../types';
import ComplimentModal from '../ComplimentModal';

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
  handleChange,
  superVibeMatch,
  openVerifiedSheet,
  onReportPress,
}: Props) => {
  const {
    matchDetails,
    otherUserProfile,
    matchCompatibility,
    matchUserActions,
  } = data;

  const [complimentState, setComplimentState] = useState(false);

  const profession = {
    Work: otherUserProfile.work,
    College: otherUserProfile.school,
  };

  const { compliments, isSuperliked } = matchUserActions;

  const handleComplimentPress = (section: SectionType) => {
    setComplimentState(true);
    console.log({ section });
  };

  // const reactAndCompliment = (compliment: Compliment) => {
  //   // handle compliment giving logic
  //   console.log(compliment);
  // };

  return (
    <>
      <View style={styles.wrapper}>
        <InViewPort
          onChange={(isVisible) => handleChange('photoDump', isVisible)}
        >
          <ProfilePicTile
            compliment={compliments.length > 0 ? compliments[0] : null}
            handleComplimentPress={handleComplimentPress}
            isSuperLiked={isSuperliked}
            openUgcSheet={openUgcSheet}
            url={otherUserProfile.userMedia[0].photoUrl ?? ''}
            variant={variant}
            showUGCBadge={
              otherUserProfile.ugcUserData.type === 'UGC_FEATURED_CREATOR'
            }
          >
            <BasicUserDetails
              age={getAge(new Date(otherUserProfile.dob))}
              isVerified={otherUserProfile.isProfileVerified}
              name={otherUserProfile.firstName}
              pronouns={otherUserProfile.pronouns}
              onClickVerifiedBadge={openVerifiedSheet}
            />
          </ProfilePicTile>
        </InViewPort>
        <Show when={matchCompatibility.showCard}>
          <InViewPort
            onChange={(isVisible) => handleChange('povMemes', isVisible)}
          >
            <HumorMatchCard
              humorScore={matchDetails.humorMatchPercentage}
              matchID={otherUserProfile.userId}
              matchName={otherUserProfile.firstName}
              matchProfilePhoto={otherUserProfile.userMedia[0].photoUrl ?? ''}
              openUgcSheet={openUgcSheet}
              povAnimationComplete={povAnimationComplete}
              povDetails={matchCompatibility.pov}
              screen={variant == 'blue' ? 'MatchRec' : 'SchmoozedYou'}
              setShowRive={setShowRive}
              showRive={showRive}
              variant={variant}
              onSnapToItem={(index) => {
                console.log('index', index);
              }}
            />
          </InViewPort>
        </Show>

        <Show when={!!profession.Work || !!profession.College}>
          <ProfessionField profession={profession} variant={variant} />
        </Show>

        <Show when={otherUserProfile.userMedia.length > 1}>
          <InViewPort
            onChange={(isVisible) => handleChange('photoDump', isVisible)}
          >
            <PhotoDumpField
              data={otherUserProfile.userMedia.slice(1)}
              otherUserId={otherUserProfile.userId}
              ownerName={otherUserProfile.firstName}
              variant={variant}
            />
          </InViewPort>
        </Show>

        <Show
          when={
            getHasData(otherUserProfile.bio) &&
            getHasData(otherUserProfile.prompt)
          }
        >
          <InViewPort
            onChange={(isVisible) => handleChange('prompts', isVisible)}
          >
            <PromptAnswerField
              answer={otherUserProfile.bio!}
              prompt={otherUserProfile.prompt!}
              variant={variant}
            />
          </InViewPort>
        </Show>

        <Show when={getHasData(otherUserProfile.watchlist)}>
          <InViewPort
            onChange={(isVisible) => handleChange('watchList', isVisible)}
          >
            <BingeListField
              data={otherUserProfile.watchlist}
              ownerName={otherUserProfile.firstName}
              variant={variant}
            />
          </InViewPort>
        </Show>

        <Show when={getHasData(otherUserProfile.artists)}>
          <InViewPort
            onChange={(isVisible) => handleChange('artists', isVisible)}
          >
            <MusicListField
              data={otherUserProfile.artists}
              ownerName={otherUserProfile.firstName}
              variant={variant}
            />
          </InViewPort>
        </Show>
        <Show when={!!matchDetails.locationText}>
          <LocationField
            location={matchDetails.locationText}
            variant={variant}
          />
        </Show>
        <ActionSection
          variant={variant}
          onReportPress={onReportPress}
          onSchmooze={schmoozeMatch}
          onSnooze={snoozeMatch}
          onSuperVibe={superVibeMatch}
        />
      </View>
      <Modal
        statusBarTranslucent // To allow the modal to go under the system statusbar in android
        animationType="slide"
        presentationStyle="fullScreen"
        visible={complimentState}
      >
        <ComplimentModal
          bingeList={otherUserProfile.watchlist}
          closeModal={() => setComplimentState(false)}
          name={otherUserProfile.firstName}
        />
      </Modal>
    </>
  );
};

export default CardContent;
