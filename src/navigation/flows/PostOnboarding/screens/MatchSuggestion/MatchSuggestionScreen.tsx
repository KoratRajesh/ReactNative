import { Image, useWindowDimensions, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoadingMatchCard, PendingMatchCard } from '../../components';
import {
  BottomSheetProvider,
  OutlinedText,
  ParticleBackground,
  ScreenFrame,
  Show,
} from '@components';

import { useMatchSuggestionsQuery, useReactToMatchMutation } from '@hooks';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { MatchSuggestionScreenNavigationProp } from './types';
import type { MatchReaction } from '@types';

const BACKGROUND = [colors.tidalGreen, colors.tidalGreen];

const MatchSuggestionsScreen = () => {
  const { height, width } = useWindowDimensions();
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[5], bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const { data: matchMap, isLoading } = useMatchSuggestionsQuery({
    select: (data) => data.pendingMatchMap,
    notifyOnChangeProps: ['data'],
  });

  const matchProfileKeyValueList = matchMap ? Array.from(matchMap) : [];
  const matchProfileData =
    matchProfileKeyValueList.length > 0 ? matchProfileKeyValueList[0][1] : null;

  const { mutate } = useReactToMatchMutation();
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const reactToMatch = (type: MatchReaction) => {
    if (matchProfileData) {
      mutate({
        matchId: matchProfileData.userId,
        status: type,
        // TODO: Add note
      });

      primitiveStorage.set(MetaInfoStorageKeys.LatestReactionOnMatchRec, type);
      navigation.goBack();
    }
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={BACKGROUND}>
        <ParticleBackground
          height={height}
          particleImageSource={require('@images/match-recommendation-screen/green-heart.webp')}
          width={width}
        >
          <View style={styles.rainbowWrapper}>
            <Image
              source={require('@images/match-recommendation-screen/rainbow.webp')}
            />
          </View>

          <View style={[styles.wrapper, wrapperStyle]}>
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
                  onAction={reactToMatch}
                />
              </Show>
            </Show>
          </View>
        </ParticleBackground>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default MatchSuggestionsScreen;
