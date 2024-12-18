import { useEffect, useMemo, useRef } from 'react';
import { Dimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { InfiniteData } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
} from '@components';
import {
  SchmoozedYouQueryData,
  useBlockUserMutation,
  useFetchInitData,
  useInitDataMutation,
  useReactToMatchMutation,
  useSchmoozedYouMatches,
  useScreenCapture,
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
import { SchmoozedYouCacheData } from '../SchmoozedYouMatches/useSchmoozedYouCache';

const { width, height } = Dimensions.get('screen');
const snapPercent = ((width + 44 + 65) * 100) / height;

const ReactToMatchScreen = ({ route, navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { item: localMatchData } = route.params;

  const { data: config } = useFetchInitData();

  const { hasNextPage, isFetchingNextPage, fetchNextPage, data } =
    useSchmoozedYouMatches();

  const { mutate: viewProfileMutate } = useViewProfileMutation({});

  const matchList = useMemo(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.schmoozedYouMatches);
  }, [data]);

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { mutate: initMutate } = useInitDataMutation();
  const actionRef = useRef<string>('');

  const { mutate } = useReactToMatchMutation({
    onMutate: () => {
      if (!!config && !config?.userAppConfig.firstSchmoozedYouMatchShown) {
        initMutate({
          firstSchmoozedYouMatchShown: true,
        });
      }
      if (actionRef.current === 'snooze') {
        navigation.goBack();
        return;
      }
      if (
        actionRef.current === 'schmooze' ||
        actionRef.current === 'superlike'
      ) {
        successMatchRef.current?.present();
        return;
      }
    },
    onSuccess: () => {
      if (matchList.length > 12 && matchList.length <= 16) {
        handleLoadMore();
      }
    },
  });

  const ugcRef = useRef<BottomSheetRef>(null);
  const reportProfileRef = useRef<ReportSheetRef>(null);
  const verifiedRef = useRef<BottomSheetRef>(null);
  const successMatchRef = useRef<BottomSheetRef>(null);

  const queryClient = useQueryClient();
  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onMutate: () => {
      const matchId = localMatchData.otherUserProfile.userId;
      reportProfileRef.current?.dismissAll();
      queryClient.setQueryData<InfiniteData<SchmoozedYouQueryData>>(
        QueryKeyGenerator.SchmoozedYouMatches(),
        (data) => {
          if (data) {
            return {
              ...data,
              pages: data.pages.map((page) => {
                return {
                  ...page,
                  totalCount: page.schmoozedYouMatches.filter(
                    (match) =>
                      match.matchSuggestion.otherUserProfile.userId !== matchId
                  ).length,
                  schmoozedYouMatches: page.schmoozedYouMatches.filter(
                    (match) =>
                      match.matchSuggestion.otherUserProfile.userId !== matchId
                  ),
                };
              }),
            };
          }
        }
      );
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

  const fireReactMutation = async (type: MatchReaction) => {
    actionRef.current = type;

    mutate({
      matchId: localMatchData.otherUserProfile.userId,
      payload: {
        matchReaction: type,
        screenType: 'SCHMOOZED_YOU',
        status: type,
        userActions: { isSuperliked: type === 'superlike' },
      },
    });
  };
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
        otherUserId: localMatchData.otherUserProfile.userId,
        reason: data.l1Reason,
        screen: 'SchmoozedYou',
      },
    });
    await unmatchMutate({
      userId: localMatchData.otherUserProfile.userId,
      isReport: data.isReport ?? true,
      reportReason: data.l1Reason,
      reportSubReason: data.l2Reason,
      reportReasonMoreText: data.otherReason,
      reportedFromFlow: 'scm_you_match',
    });
  };

  const onReportPress = () => reportProfileRef.current?.openL1Sheet();

  const navigateToChatScreen = () => {
    navigation.navigate('ChatMessages', {
      screen: 'NonCSChatMessagesList',
      params: {
        chatRoomId: localMatchData.matchDetails.chatroomId ?? '',
        fromSchmoozedYou: true,
      },
    });
    successMatchRef.current?.dismiss();
  };

  const navigateToMatchProfile = () => {
    navigation.navigate('MatchProfile', {
      chatRoomId: localMatchData.matchDetails.chatroomId,
      userId: localMatchData.otherUserProfile.userId,
      from: 'schmoozedYou',
    });
  };

  useScreenCapture();

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      queryClient.setQueryData<SchmoozedYouCacheData>(
        QueryKeyGenerator.SchmoozedYouCache(),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            didVisitViewProfileInLastVisit: true,
            didSchmoozeSomeoneInLastVisit: actionRef.current === 'schmooze',
          };
        }
      );
    });
    return () => {
      listener();
    };
  }, [navigation, queryClient]);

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
          <PendingMatchCard
            data={localMatchData}
            isOnTop={false}
            matchType="schmooze"
            openUgcSheet={() => ugcRef.current?.present()}
            openVerifiedSheet={openVerifiedSheet}
            variant="blue"
            onAction={fireReactMutation}
            onReportPress={onReportPress}
          />
        </View>
      </ScreenFrame>
      <BottomSheet
        ref={ugcRef}
        snapPoints={[`${snapPercent}%`]}
        backgroundComponent={({ ...props }) => (
          <UgcProfileSheet
            imageSource={localMatchData.otherUserProfile.userMedia[0].photoUrl}
            matchName={localMatchData.otherUserProfile.firstName}
            ugcData={localMatchData.otherUserProfile.ugcUserData}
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
            matchId: localMatchData.otherUserProfile.userId,
            matchName: localMatchData.otherUserProfile.firstName,
            chatRoomId: localMatchData.matchDetails.chatroomId ?? '',
            matchProfilePicUrl:
              localMatchData.otherUserProfile.userMedia?.[0]?.photoUrl ?? '',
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
