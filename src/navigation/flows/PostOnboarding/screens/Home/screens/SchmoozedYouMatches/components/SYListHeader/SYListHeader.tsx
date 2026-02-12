import React from 'react';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import { IncognitoModeOffNudgeCard, PokeHeader, ComplimentSection } from '..';
import { PokedYou } from '../PokeSection';
import { MatchProfile, SyMiniViewProfile } from '@api/v3/matches/types';
import { useUserDetailsQuery } from '@hooks';

interface SYBucket {
  title: string;
  data: SyMiniViewProfile[];
  bucketName: string;
  bucketId: number;
}

interface SYListHeaderProps {
  hasMatches: boolean;
  syGrid: SYBucket[];
  totalSyProfiles: number;
  u2_pokes_count: number;
  navigateToMatchScreen: (index: number, item?: MatchProfile) => void;
  onPokeHeaderPress: () => void;
  seeAllComplimentedYou: () => void;
  seeAllPokedYou: () => void;
  setIncognitoOffModal: (visible: boolean) => void;
}

const SYListHeader = ({
  hasMatches,
  syGrid,
  totalSyProfiles,
  u2_pokes_count,
  navigateToMatchScreen,
  onPokeHeaderPress,
  seeAllComplimentedYou,
  seeAllPokedYou,
  setIncognitoOffModal,
}: SYListHeaderProps) => {
  const pokeBucket = syGrid?.find((item) => item.title === 'POKE');
  const hasPokeGrid = syGrid?.some(
    (item) => item.title === 'POKE' && item.data?.length > 0
  );
  const complimentBucket = syGrid?.find(
    (item) => item.title === 'COMPLIMENTED'
  );
  const hasComplimentGrid = syGrid?.some(
    (item) => item.title === 'COMPLIMENTED' && item.data?.length > 0
  );
  const { data: user } = useUserDetailsQuery();

  return (
    <>
      {user?.incognitoStatus ? (
        <View style={{ paddingHorizontal: dimensions[5] }}>
          <IncognitoModeOffNudgeCard
            isPokeProfilesPresent={u2_pokes_count > 0}
            isSyProfilesPresent={(syGrid?.length ?? 0) > 0}
            onPressOff={() => setIncognitoOffModal(true)}
          />
        </View>
      ) : null}
      {hasPokeGrid ? (
        <>
          {user?.gender === 'Male' && totalSyProfiles > 12 && (
            <PokeHeader
              source="schmoozed-you"
              u2_pokes_count={u2_pokes_count}
              is_ai_match_search_eligible={
                hasMatches ? user?.gender === 'Female' : false
              }
              onPress={onPokeHeaderPress}
            />
          )}
          <PokedYou
            data={pokeBucket?.data ?? []}
            navigateToMatchScreen={navigateToMatchScreen}
            seeAllPokedYou={seeAllPokedYou}
            title={'Poked you'}
          />
        </>
      ) : null}
      {hasComplimentGrid ? (
        <ComplimentSection
          data={complimentBucket?.data ?? []}
          navigateToMatchScreen={navigateToMatchScreen}
          seeAllComplimentYou={seeAllComplimentedYou}
          title={'Complimented you'}
        />
      ) : null}
    </>
  );
};

export default React.memo(SYListHeader);
