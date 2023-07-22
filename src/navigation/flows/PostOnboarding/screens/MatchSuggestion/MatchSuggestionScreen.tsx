import { Dimensions, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoadingMatchCard, PendingMatchCard } from '../../components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  Show,
} from '@components';

import { useMatchSuggestionsQuery, useReactToMatchMutation } from '@hooks';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { MatchSuggestionScreenNavigationProp } from './types';
import type { MatchReaction } from '@types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useRef } from 'react';
import { UgcProfileSheet } from './components';

const BACKGROUND = [colors.tidalGreen, colors.tidalGreen];

const MatchSuggestionsScreen = () => {
  const { top } = useSafeAreaInsets();
  const { width, height } = Dimensions.get('screen');
  const snapPercent = ((width + 44 + 65) * 100) / height;

  const { data: matchList = [], isLoading } = useMatchSuggestionsQuery({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });

  const matchProfileData = matchList.length > 0 ? matchList[0] : null;

  const ugcRef = useRef<BottomSheetRef>(null);

  const { mutate } = useReactToMatchMutation();
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const reactToMatch = async (type: MatchReaction) => {
    if (matchProfileData) {
      mutate({
        matchId: matchProfileData.otherUserProfile.userId,
        status: type,
      });

      primitiveStorage.set(MetaInfoStorageKeys.LatestReactionOnMatchRec, type);
      navigation.goBack();
    }
  };
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[14]) };
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        // Prevent default behavior of leaving the screen

        if (e.data.action.type === 'GO_BACK' && matchList.length > 1) {
          e.preventDefault();
        }

        // Prompt the user before leaving the screen
      }),
    [navigation, matchList]
  );
  const openUgcSheet = () => {
    ugcRef.current?.present();
  };
  return (
    <BottomSheetProvider>
      <ScreenFrame colors={BACKGROUND}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <View style={styles.headerWrapper}>
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              #GottaMatch
            </OutlinedText>
          </View>
          <Show fallback={<LoadingMatchCard isPending />} when={!isLoading}>
            <Show when={!!matchProfileData}>
              <PendingMatchCard
                isOnTop
                data={matchProfileData!}
                openUgcSheet={openUgcSheet}
                variant="green"
                onAction={reactToMatch}
              />
            </Show>
          </Show>
        </View>
      </ScreenFrame>
      <BottomSheet
        ref={ugcRef}
        snapPoints={[`${snapPercent}%`]}
        backgroundComponent={({ ...props }) => (
          <UgcProfileSheet
            imageSource={matchList[0].otherUserProfile.userMedia[0].photoUrl}
            matchName={matchList[0].otherUserProfile.firstName}
            ugcData={matchList[0].otherUserProfile.ugcUserData}
            {...props}
          />
        )}
      >
        {/* TODO: change it later. We do not want anything here and our bottom sheet should be able to handle it */}
        <View />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default MatchSuggestionsScreen;
