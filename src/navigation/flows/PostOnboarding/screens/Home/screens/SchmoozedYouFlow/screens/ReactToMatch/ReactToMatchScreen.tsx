import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';

import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
} from '@components';
import {
  SchmoozedYouCacheData,
  SchmoozedYouMatchesV2QueryData,
  useBlockUserMutation,
  useFetchInitData,
  useFetchSyBucketData,
  useInitDataMutation,
  useReactToMatchMutation,
  useViewProfileMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { MatchReaction } from '@types';
import { QueryKeyGenerator } from '@utils';

import { Header, MatchSuccessModal } from './components';
import styles from './styles';
import type { Props } from './types';
import { colors } from '@foundation';
import { ReportProfileSheets } from '@navigation/flows/Common';
import {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import {
  UgcProfileSheet,
  VerifiedBottomSheet,
} from '@navigation/flows/PostOnboarding/screens/MatchRec/components';
import { PendingMatchCard } from '@navigation/flows/PostOnboarding/components';
import { useCalculateSyGrid } from '../SchmoozedYouMatches/hooks';
import { PendingMatchRef } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/types';

const { width, height } = Dimensions.get('screen');
const snapPercent = ((width + 44 + 65) * 100) / height;

const ReactToMatchScreen = ({ route, navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { indexOfMatch } = route.params;
  const { checkForRefetch } = useFetchSyBucketData();

  const { sections } = useCalculateSyGrid();

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const { data: config } = useFetchInitData();

  const { mutate: viewProfileMutate } = useViewProfileMutation({});
  const { mutate: initMutate } = useInitDataMutation();
  const actionRef = useRef<string>('');
  const handlePostMatchAction = useCallback(() => {
    if (actionRef.current === 'snooze') {
      pendingMatchRef.current?.scrollToTop();
      // navigateToPrevScreen();
      return;
    }
    if (actionRef.current === 'schmooze' || actionRef.current === 'superlike') {
      successMatchRef.current?.present();
      return;
    }
  }, []);

  const { mutate } = useReactToMatchMutation({
    onMutate: () => {
      // setCurrentIndex(currentIndex + 1);
      if (!!config && !config?.userAppConfig.firstSchmoozedYouMatchShown) {
        initMutate({
          firstSchmoozedYouMatchShown: true,
        });
      }
    },
    onSuccess: () => {
      checkForRefetch();
    },
  });

  const currentMatch = useMemo(() => {
    const flattenedMatches = sections.flatMap((section) => section.data);
    const positiveActions = ['superlike', 'schmooze'];

    if (
      flattenedMatches.length === 0 &&
      !positiveActions.includes(actionRef.current)
    ) {
      navigateToPrevScreen();
      return null;
    }

    if (indexOfMatch >= flattenedMatches.length) {
      return flattenedMatches[0];
    }
    return flattenedMatches[indexOfMatch];
  }, [indexOfMatch, navigateToPrevScreen, sections]);
  const cachedMatch = useRef(currentMatch); // Cache the current match

  const ugcRef = useRef<BottomSheetRef>(null);
  const reportProfileRef = useRef<ReportSheetRef>(null);
  const verifiedRef = useRef<BottomSheetRef>(null);
  const successMatchRef = useRef<BottomSheetRef>(null);
  const pendingMatchRef = useRef<PendingMatchRef>(null);

  const queryClient = useQueryClient();
  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onMutate: () => {
      const matchId = currentMatch?.otherUserProfile.userId ?? -1;
      reportProfileRef.current?.dismissAll();
      queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
        QueryKeyGenerator.SchmoozedYouBucketedMatches(),
        (data) => {
          if (!data) return data;
          return {
            ...data,
            bucketedSyMatches: data.bucketedSyMatches.map((bucket) => {
              return {
                ...bucket,
                matches: bucket.matches.filter(
                  (item) => item.otherUserProfile.userId !== matchId
                ),
              };
            }),
          };
        }
      );
      checkForRefetch();
      navigateToPrevScreen();
      return true;
    },
    onSuccess: () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Toast.show({
        type: 'successToast',
        text1: 'Profile reported',
        text2: 'We will take appropriate actions',
      });
    },
  });

  const fireReactMutation = useCallback(
    async (type: MatchReaction) => {
      actionRef.current = type;
      cachedMatch.current = currentMatch;

      handlePostMatchAction();

      mutate({
        matchId: currentMatch?.otherUserProfile.userId ?? -1,
        payload: {
          matchReaction: type,
          screenType: 'SCHMOOZED_YOU',
          status: type,
          userActions: { isSuperliked: type === 'superlike' },
        },
      });
    },
    [currentMatch, handlePostMatchAction, mutate]
  );

  const openVerifiedSheet = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Other User Verified Button',
    });
    verifiedRef.current?.present();
  };

  const reportProfile = async (data: ReportFnProps) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Report Profile',
      properties: {
        otherUserId: currentMatch?.otherUserProfile.userId ?? -1,
        reason: data.l1Reason,
        screen: 'SchmoozedYou',
      },
    });
    await unmatchMutate({
      userId: currentMatch?.otherUserProfile.userId ?? -1,
      isReport: data.isReport ?? true,
      reportReason: data.l1Reason,
      reportSubReason: data.l2Reason,
      reportReasonMoreText: data.otherReason,
      reportedFromFlow: 'scm_you_match',
    });
  };

  const onReportPress = () => reportProfileRef.current?.openL1Sheet();

  const navigateToChatScreen = () => {
    const chatroomId = cachedMatch.current?.matchDetails.chatroomId ?? '';
    if (!chatroomId) return;
    navigation.replace('ChatMessages', {
      screen: 'NonCSChatMessagesList',
      params: {
        chatRoomId: chatroomId,
        fromSchmoozedYou: true,
      },
    });
    successMatchRef.current?.dismiss();
  };

  const navigateToMatchProfile = () => {
    navigation.navigate('MatchProfile', {
      chatRoomId: currentMatch?.matchDetails.chatroomId ?? '',
      userId: currentMatch?.otherUserProfile.userId ?? -1,
      from: 'schmoozedYou',
    });
  };

  // useScreenCapture();

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      queryClient.setQueryData<SchmoozedYouCacheData>(
        QueryKeyGenerator.SchmoozedYouCache(),
        (prev) => {
          if (!prev) return prev;
          const newProfileVisitSet = new Set(prev.profileVisitSet);
          newProfileVisitSet.add({
            userId: currentMatch?.otherUserProfile.userId ?? -1,
            didTakeAction: !!actionRef.current,
          });

          // if the user has taken any action, clear the set
          if (actionRef.current.length > 0) {
            newProfileVisitSet.clear();
          }

          return {
            ...prev,
            didVisitViewProfileInLastVisit: true,
            didSchmoozeSomeoneInLastVisit: actionRef.current === 'schmooze',
            profileVisitSet: newProfileVisitSet,
          };
        }
      );
    });
    return () => {
      listener();
    };
  }, [currentMatch?.otherUserProfile.userId, navigation, queryClient]);

  useEffect(() => {
    viewProfileMutate({
      payload: {
        flow_name: 'SY_FULL_VIEW',
        other_user_ids: [route.params.item.otherUserProfile.userId],
      },
    });
  }, [route.params, viewProfileMutate]);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, { paddingTop: Math.max(48, top) }]}>
          <View style={{ paddingHorizontal: 20 }}>
            <Header onBackPress={navigateToPrevScreen} />
          </View>
          {currentMatch ? (
            <PendingMatchCard
              ref={pendingMatchRef}
              data={currentMatch}
              isOnTop={false}
              matchType="schmooze"
              openUgcSheet={() => ugcRef.current?.present()}
              openVerifiedSheet={openVerifiedSheet}
              variant="blue"
              onAction={fireReactMutation}
              onReportPress={onReportPress}
            />
          ) : null}
        </View>
      </ScreenFrame>
      <BottomSheet
        ref={ugcRef}
        snapPoints={[`${snapPercent}%`]}
        backgroundComponent={({ ...props }) => (
          <UgcProfileSheet
            matchName={currentMatch?.otherUserProfile.firstName ?? ''}
            ugcData={currentMatch?.otherUserProfile.ugcUserData}
            imageSource={
              currentMatch?.otherUserProfile.userMedia[0].photoUrl ?? ''
            }
            {...props}
          />
        )}
      >
        {/* TODO: Rendering empty view is not the "ideal" solution */}
        <View />
      </BottomSheet>

      <ReportProfileSheets
        ref={reportProfileRef}
        flow="match"
        reportProfile={reportProfile}
      />

      <BottomSheet
        ref={successMatchRef}
        autoClose={false}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.arcticBlue,
        }}
      >
        <MatchSuccessModal
          navigateToChatScreen={navigateToChatScreen}
          navigateToMatchProfile={navigateToMatchProfile}
          navigateToPrevScreen={navigateToPrevScreen}
          routeParams={{
            matchId: cachedMatch.current?.otherUserProfile.userId ?? -1,
            matchName: cachedMatch.current?.otherUserProfile.firstName ?? '',
            chatRoomId: cachedMatch.current?.matchDetails.chatroomId ?? '',
            matchProfilePicUrl:
              cachedMatch.current?.otherUserProfile.userMedia?.[0]?.photoUrl ??
              '',
            variant: 'blue',
            action: actionRef.current,
          }}
        />
      </BottomSheet>

      <BottomSheet ref={verifiedRef}>
        <VerifiedBottomSheet
          onPressVerify={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.MatchRecCard,
              eventName: 'Pressed verify from bottom sheet',
            });
            navigation.navigate('ProfileVerification', {
              screen: 'PoseVerificationInstructions',
            });
          }}
        />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default ReactToMatchScreen;
