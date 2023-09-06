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
  MatchSuggestionsQueryData,
  useBlockUserMutation,
  useFetchInitData,
  useInitDataMutation,
  useMatchSuggestionsQuery,
  useReactToMatchMutation,
} from '@hooks';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { MatchProfile } from './types';
import type { InitData, MatchReaction } from '@types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SchmoozedYouSheet,
  UgcProfileSheet,
  VerifiedBottomSheet,
} from './components';
import type { Props, MatchWidget } from './types';
import { ScrollToComponent } from '../MatchRizz/types';
import {
  ReportOptionsSheetContent,
  OtherOptionsSheet,
} from '../ChatMessages/screens/NonCSChatMessagesList/components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import Toast from 'react-native-toast-message';
const BACKGROUND = [colors.tidalGreen, colors.tidalGreen];

const MatchSuggestionsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { width, height } = Dimensions.get('screen');
  const snapPercent = ((width + 44 + 65) * 100) / height;

  const { data, isLoading } = useMatchSuggestionsQuery({
    select: (data) => ({
      matchList: data.pendingMatchList,
      matchWidget: data.matchWidget,
    }),
    notifyOnChangeProps: ['data'],
  });
  const matchList = useMemo(() => data?.matchList ?? [], [data]);
  const widgetState: MatchWidget | undefined = useMemo(
    () => data?.matchWidget,
    [data]
  );

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const initMutation = useInitDataMutation();

  const matchProfileData = matchList.length > 0 ? matchList[0] : null;

  const ugcRef = useRef<BottomSheetRef>(null);
  const schmoozedYouRef = useRef<BottomSheetRef>(null);
  const verifiedRef = useRef<BottomSheetRef>(null);
  const reportOptionsRef = useRef<BottomSheetRef>(null);
  const otherReportOptionsRef = useRef<BottomSheetRef>(null);
  const queryClient = useQueryClient();

  const allowBackActionRef = useRef<boolean>(false);

  const [localMatchData, setLocalMatchData] = useState<MatchProfile>();
  const { mutate } = useReactToMatchMutation({});
  const [hasReported, setHasReported] = useState(false);
  const [action, setAction] = useState('');
  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onMutate: () => {
      otherReportOptionsRef.current?.close();
      reportOptionsRef.current?.dismiss();
      setHasReported(true);
      const matchId = localMatchData?.otherUserProfile.userId;
      queryClient.setQueryData<MatchSuggestionsQueryData>(
        QueryKeyGenerator.MatchUsers(),
        (data) => {
          if (data) {
            const updatedPendingMatchList = data.pendingMatchList.filter(
              (matchData) => {
                return matchData.otherUserProfile.userId !== matchId;
              }
            );

            if (
              updatedPendingMatchList.length !== data.pendingMatchList.length
            ) {
              return {
                ...data,
                pendingMatchList: updatedPendingMatchList,
              };
            }
          }
        }
      );
      return true;
    },
    onSuccess: () => {
      Toast.show({
        type: 'successToast',
        text1: 'Profile reported',
        text2: 'We will take appropriate actions',
      });
    },
  });

  const reportProfile = (reason: string) => {
    if (reason == 'Other') {
      otherReportOptionsRef.current?.present();
    } else {
      if (matchProfileData) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchRecCard,
          eventName: 'Report Profile',
          properties: {
            otherUserId: matchProfileData.otherUserProfile.userId,
            reason,
          },
        });
      }
      unmatchMutate({
        userId: localMatchData?.otherUserProfile.userId ?? -1,
        isReport: true,
        reportReason: reason,
        reportedFromFlow: 'match',
      });
    }
  };

  const onReportPress = () => reportOptionsRef.current?.present();

  const reactToMatch = async (type: MatchReaction) => {
    initMutation.mutate({
      firstMatchShown: true,
    });
    setAction(type);
    if (config && matchProfileData) {
      const matchData =
        type === 'schmooze' || type === 'superlike'
          ? widgetState?.widgetDetails.reactedSchmooze
          : widgetState?.widgetDetails.reactedSnooze;

      primitiveStorage.set(MetaInfoStorageKeys.LatestReactionOnMatchRec, type);
      primitiveStorage.set(
        MetaInfoStorageKeys.WidgetData,
        JSON.stringify(matchData)
      );
      if (type !== 'snooze') {
        if (config.matchRecCount > 2) {
          setTimeout(() => {
            allowBackActionRef.current = true;
            navigation.goBack();
            queryClient.setQueryData(
              QueryKeyGenerator.InitData(),
              (data: InitData) => {
                if (!data) {
                  return;
                }
                return {
                  ...data,
                  userAppConfig: {
                    ...data.userAppConfig,
                    showSchmoozedYouIntervention: true,
                  },
                };
              }
            );
          }, 2500);
        }
        schmoozedYouRef.current?.present();
        initMutation.mutateAsync({
          matchRecCount: (config.matchRecCount ?? 0) + 1,
        });
      } else {
        allowBackActionRef.current = true;
        navigation.goBack();
        queryClient.setQueryData(
          QueryKeyGenerator.InitData(),
          (data: InitData) => {
            if (!data) {
              return;
            }
            return {
              ...data,
              userAppConfig: {
                ...data.userAppConfig,
                showSchmoozedYouIntervention: true,
              },
            };
          }
        );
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
        if (
          e.data.action.type === 'GO_BACK' &&
          matchList.length > 0 &&
          !allowBackActionRef.current
        ) {
          e.preventDefault();
        }

        // Prompt the user before leaving the screen
      }),
    [navigation, matchList]
  );

  const openUgcSheet = () => {
    if (localMatchData) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Creator button',
        properties: {
          otherUserId: localMatchData.otherUserProfile.userId,
          screen: 'MatchRec Screen',
        },
      });
    }
    ugcRef.current?.present();
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      allowBackActionRef.current = true;
      navigation.goBack();
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (data: InitData) => {
          if (!data) {
            return;
          }
          return {
            ...data,
            userAppConfig: {
              ...data.userAppConfig,
              showSchmoozedYouIntervention: true,
            },
          };
        }
      );
    }
  };

  const openVerifiedSheet = () => {
    verifiedRef.current?.present();
  };
  useEffect(() => {
    if (matchProfileData) {
      setLocalMatchData(matchProfileData);
    }
  }, [matchProfileData]);

  if (!config) {
    return null;
  }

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
                onReportPress={onReportPress}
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
          userId={localMatchData ? localMatchData.otherUserProfile.userId : -1}
          navigateToSwipeMemes={
            config.matchRecCount <= 2
              ? () => {
                  allowBackActionRef.current = true;
                  navigation.goBack();
                  queryClient.setQueryData(
                    QueryKeyGenerator.InitData(),
                    (data: InitData) => {
                      if (!data) {
                        return;
                      }
                      return {
                        ...data,
                        userAppConfig: {
                          ...data.userAppConfig,
                          showSchmoozedYouIntervention: true,
                        },
                      };
                    }
                  );
                }
              : undefined
          }
          photoUrl={
            localMatchData
              ? localMatchData.otherUserProfile.userMedia[0].photoUrl
              : ''
          }
        />
      </BottomSheet>

      <BottomSheet
        ref={otherReportOptionsRef}
        onDismiss={() => {
          if (hasReported) {
            navigateToPrevScreen();
          }
        }}
      >
        <OtherOptionsSheet
          onPressBack={() => otherReportOptionsRef.current?.close()}
          onPressSubmit={reportProfile}
        />
      </BottomSheet>
      <BottomSheet
        ref={reportOptionsRef}
        onDismiss={() => {
          if (hasReported) {
            navigateToPrevScreen();
          }
        }}
      >
        <ReportOptionsSheetContent
          reportedFromFlow="match"
          onReport={reportProfile}
        />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default MatchSuggestionsScreen;
