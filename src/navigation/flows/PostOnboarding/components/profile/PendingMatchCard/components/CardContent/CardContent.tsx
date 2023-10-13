import { createContext, useCallback, useRef, useState } from 'react';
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
import { BottomSheet, BottomSheetRef, Show } from '@components';

import { getAge } from '@utils';

import styles from './styles';

import type { Props } from './types';
import ActionSection from '../ActionSection';
import { SectionType } from '../../types';
import { ComplimentSheet } from '@navigation/flows/PostOnboarding/components/match';
import { MatchSuggestionScreenNavigationProp } from '../../../../../screens/MatchSuggestion/types';
import { useNavigation } from '@react-navigation/native';
const getHasData = (field?: string | Array<unknown>) => {
  return !!field && field.length > 0;
};
const dummyHandlePress = (section) => console.log(section);
export const ComplimentSectionContext =
  createContext<(section: SectionType) => void>(dummyHandlePress);

const CardContent = ({
  data,
  variant,
  schmoozeMatch,
  snoozeMatch,
  setShowRive,
  showRive,
  povAnimationComplete,
  openUgcSheet,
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

  const complimentSheetRef = useRef<BottomSheetRef>(null);
  const [complimentSection, setComplimentSection] = useState<SectionType>();
  const [indexToCompliment, setIndexToCompliment] = useState<number>(0);

  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();

  const profession = {
    Work: otherUserProfile.work,
    College: otherUserProfile.school,
  };

  const { compliments, isSuperliked } = matchUserActions;

  const handleComplimentPress = useCallback(
    (section: SectionType) => {
      console.log(indexToCompliment);
      setComplimentSection(section);
      navigation.navigate('MatchRizz', {
        component: 'povMemes',
        rizzedFrom: 'profileRec',
        index: indexToCompliment,
      });
    },
    [navigation, indexToCompliment]
  );

  return (
    <ComplimentSectionContext.Provider value={handleComplimentPress}>
      <View style={styles.wrapper}>
        <ProfilePicTile
          compliment={compliments.length > 0 ? compliments[0] : null}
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
        <Show when={matchCompatibility.showCard}>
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
            onSnapToItem={setIndexToCompliment}
          />
        </Show>

        <Show when={!!profession.Work || !!profession.College}>
          <ProfessionField profession={profession} variant={variant} />
        </Show>

        <Show when={otherUserProfile.userMedia.length > 1}>
          <PhotoDumpField
            data={otherUserProfile.userMedia.slice(1)}
            otherUserId={otherUserProfile.userId}
            ownerName={otherUserProfile.firstName}
            variant={variant}
            onSnapToIndex={setIndexToCompliment}
          />
        </Show>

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

        <Show when={getHasData(otherUserProfile.watchlist)}>
          <BingeListField
            data={otherUserProfile.watchlist}
            ownerName={otherUserProfile.firstName}
            variant={variant}
          />
        </Show>

        <Show when={getHasData(otherUserProfile.artists)}>
          <MusicListField
            data={otherUserProfile.artists}
            ownerName={otherUserProfile.firstName}
            variant={variant}
          />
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
      <BottomSheet
        ref={complimentSheetRef}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
      >
        <View style={{ flex: 1 }}>
          <ComplimentSheet
            index={1}
            section={complimentSection as SectionType}
            closeModal={() => {
              complimentSheetRef.current?.dismiss();
            }}
          />
        </View>
      </BottomSheet>
    </ComplimentSectionContext.Provider>
  );
};

export default CardContent;
