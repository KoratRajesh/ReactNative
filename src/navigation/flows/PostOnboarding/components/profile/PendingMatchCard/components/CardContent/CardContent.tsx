import { createContext, useCallback, useContext, useState } from 'react';
import { View } from 'react-native';
import {
  BingeListField,
  HumorMatchCard,
  LocationField,
  MoreSectionsField,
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
import { SectionType } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { AnalyticsManager, EventEnum } from '@managers';
import { dimensions } from '@foundation';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchSuggestion/screens/SuggestionScreen/types';
import { ScrollPercentValueContext } from '../../providers';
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

  const [indexToCompliment, setIndexToCompliment] = useState<number>(0);

  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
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
  const { compliments, isSuperliked } = matchUserActions;

  const handleComplimentPress = useCallback(
    (section: SectionType) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Add compliments',
        properties: { section },
      });
      navigation.navigate('Compliment', {
        section,
        index: indexToCompliment,
      });
    },
    [navigation, indexToCompliment]
  );

  const cardScrollPercent = useContext(ScrollPercentValueContext);

  const videoOutOfRange = cardScrollPercent < 5 || cardScrollPercent > 45;

  return (
    <ComplimentSectionContext.Provider value={handleComplimentPress}>
      <View style={styles.wrapper}>
        <PaddedWrapper>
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
        </PaddedWrapper>
        <Show when={matchCompatibility.showCard}>
          <PaddedWrapper>
            <HumorMatchCard
              humorScore={matchDetails.humorMatchPercentage.toString()}
              matchID={otherUserProfile.userId}
              matchName={otherUserProfile.firstName}
              matchProfilePhoto={otherUserProfile.userMedia[0].photoUrl ?? ''}
              newFlow={matchCompatibility.newFlow}
              openUgcSheet={openUgcSheet}
              povAnimationComplete={povAnimationComplete}
              povDetails={matchCompatibility.pov}
              screen={variant == 'blue' ? 'MatchRec' : 'SchmoozedYou'}
              setShowRive={setShowRive}
              showRive={showRive}
              variant={variant}
              videoOutOfRange={videoOutOfRange}
              onSnapToItem={(i) => setIndexToCompliment(i - 1)}
            />
          </PaddedWrapper>
        </Show>

        <Show
          when={
            !!profession.Work || !!profession.College || !!profession.Languages
          }
        >
          <PaddedWrapper>
            <ProfessionField profession={profession} variant={variant} />
          </PaddedWrapper>
        </Show>

        <Show when={otherUserProfile.userMedia.length > 1}>
          <PaddedWrapper>
            <PhotoDumpField
              data={otherUserProfile.userMedia.slice(1)}
              otherUserId={otherUserProfile.userId}
              ownerName={otherUserProfile.firstName}
              variant={variant}
              onSnapToIndex={(i) => setIndexToCompliment(i + 1)}
            />
          </PaddedWrapper>
        </Show>
        <Show when={hasMoreSections}>
          <MoreSectionsField moreSections={moreSections} variant={variant} />
        </Show>

        {otherUserProfile.bioPromptResponses.length > 0 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={otherUserProfile.bioPromptResponses[0].response}
              prompt={otherUserProfile.bioPromptResponses[0].prompt}
              variant={variant}
            />
          </PaddedWrapper>
        ) : null}

        <Show when={getHasData(otherUserProfile.watchlist)}>
          <PaddedWrapper>
            <BingeListField
              data={otherUserProfile.watchlist}
              ownerName={otherUserProfile.firstName}
              variant={variant}
            />
          </PaddedWrapper>
        </Show>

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
              prompt={otherUserProfile.bioPromptResponses[1].prompt}
              variant={variant}
            />
          </PaddedWrapper>
        ) : null}

        <Show when={!!matchDetails.locationText}>
          <PaddedWrapper>
            <LocationField
              hometown={otherUserProfile.hometown}
              location={matchDetails.locationText}
              variant={variant}
            />
          </PaddedWrapper>
        </Show>

        <PaddedWrapper>
          <ActionSection
            variant={variant}
            onReportPress={onReportPress}
            onSchmooze={schmoozeMatch}
            onSnooze={snoozeMatch}
            onSuperVibe={superVibeMatch}
          />
        </PaddedWrapper>
      </View>
    </ComplimentSectionContext.Provider>
  );
};

export default CardContent;

export const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: dimensions[5] }}>{children}</View>;
};
