import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoadingMatchCard, PendingMatchCard } from '../../components';
import {
  BottomSheetProvider,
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
import { useEffect } from 'react';

const BACKGROUND = [colors.tidalGreen, colors.tidalGreen];

const MatchSuggestionsScreen = () => {
  const { top } = useSafeAreaInsets();

  const { data: matchList = [], isLoading } = useMatchSuggestionsQuery({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });

  const matchProfileData = matchList.length > 0 ? matchList[0] : null;

  const { mutate } = useReactToMatchMutation();
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const reactToMatch = (type: MatchReaction) => {
    if (matchProfileData) {
      mutate({
        matchId: matchProfileData.otherUserProfile.userId,
        status: type,
        // TODO: Add note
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
                variant="green"
                onAction={reactToMatch}
              />
            </Show>
          </Show>
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default MatchSuggestionsScreen;
