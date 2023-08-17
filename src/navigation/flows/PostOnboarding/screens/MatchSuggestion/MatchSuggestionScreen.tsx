import { Dimensions, View } from 'react-native';

import { LoadingMatchCard, PendingMatchCard } from '../../components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  Show,
} from '@components';

import {
  useFetchInitData,
  useInitDataMutation,
  useMatchSuggestionsQuery,
  useReactToMatchMutation,
} from '@hooks';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { MatchProfile } from './types';
import type { MatchReaction } from '@types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useRef, useState } from 'react';
import {
  SchmoozedYouSheet,
  UgcProfileSheet,
  VerifiedBottomSheet,
} from './components';
import { Props } from './types';
import { ScrollToComponent } from '../MatchRizz/types';
const BACKGROUND = [colors.tidalGreen, colors.tidalGreen];

const MatchSuggestionsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { width, height } = Dimensions.get('screen');
  const snapPercent = ((width + 44 + 65) * 100) / height;

  const { data: matchList = [], isLoading } = useMatchSuggestionsQuery({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const initMutation = useInitDataMutation();

  const matchProfileData = matchList.length > 0 ? matchList[0] : null;

  const ugcRef = useRef<BottomSheetRef>(null);
  const schmoozedYouRef = useRef<BottomSheetRef>(null);
  const verifiedRef = useRef<BottomSheetRef>(null);

  const [localMatchData, setLocalMatchData] = useState<MatchProfile>();
  const { mutate } = useReactToMatchMutation({});
  const [action, setAction] = useState('');

  const reactToMatch = async (type: MatchReaction) => {
    setAction(type);
    if (config && matchProfileData) {
      primitiveStorage.set(MetaInfoStorageKeys.LatestReactionOnMatchRec, type);
      if (type !== 'snooze') {
        if (config.matchRecCount > 2) {
          setTimeout(() => {
            navigation.goBack();
          }, 2500);
        }
        schmoozedYouRef.current?.present();
        initMutation.mutateAsync({
          matchRecCount: (config.matchRecCount ?? 0) + 1,
        });
      } else {
        navigation.goBack();
      }
      mutate({
        matchId: matchProfileData.otherUserProfile.userId,
        status: type,
        userActions: { isSuperliked: type === 'superlike' },
      });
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

  const openVerifiedSheet = () => {
    verifiedRef.current?.present();
  };

  useEffect(() => {
    if (matchProfileData) {
      setLocalMatchData(matchProfileData);
    }
  }, [matchProfileData]);
  return (
    <BottomSheetProvider>
      <ScreenFrame colors={BACKGROUND}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <View style={styles.headerWrapper}>
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              #profilerec
            </OutlinedText>
          </View>
          <Show fallback={<LoadingMatchCard isPending />} when={!isLoading}>
            <Show when={!!matchProfileData}>
              <PendingMatchCard
                isOnTop
                data={matchProfileData!}
                openUgcSheet={openUgcSheet}
                openVerifiedSheet={openVerifiedSheet}
                variant="green"
                navigateToRizz={(component: ScrollToComponent) => {
                  navigation.navigate('MatchRizz', {
                    rizzedFrom: 'profileRec',
                    component: component,
                    // index: 2,
                  });
                }}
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
      <BottomSheet ref={verifiedRef}>
        <VerifiedBottomSheet
          onPressVerify={() => {
            navigation.navigate('ProfileVerification', {
              screen: 'VerificationInstructions',
            });
          }}
        />
      </BottomSheet>
      <BottomSheet
        ref={schmoozedYouRef}
        backgroundStyle={{ backgroundColor: colors.tidalGreen }}
        enablePanDownToClose={false}
        snapPoints={['100%']}
      >
        <SchmoozedYouSheet
          action={action}
          metaText={`It's their turn now!`}
          name={localMatchData ? localMatchData.otherUserProfile.firstName : ''}
          navigateToSwipeMemes={() => {
            navigation.goBack();
          }}
          photoUrl={
            localMatchData
              ? localMatchData.otherUserProfile.userMedia[0].photoUrl
              : ''
          }
        />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default MatchSuggestionsScreen;
