import { useMemo, useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { InfiniteData } from '@tanstack/react-query';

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
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { MatchReaction } from '@types';
import { QueryKeyGenerator } from '@utils';

import { PendingMatchCard } from '../../components';
import {
  OtherOptionsSheet,
  ReportOptionsSheetContent,
} from '../ChatMessages/screens/NonCSChatMessagesList/components';

import { Header, MatchSuccessModal } from './components';
import styles from './styles';
import type { Props } from './types';
import { UgcProfileSheet, VerifiedBottomSheet } from '../MatchRec/components';
import { colors } from '@foundation';

const { width, height } = Dimensions.get('screen');
const snapPercent = ((width + 44 + 65) * 100) / height;

const ReactToMatchScreen = ({ route, navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { item: localMatchData } = route.params;

  const { data: config } = useFetchInitData();

  const { hasNextPage, isFetchingNextPage, fetchNextPage, data } =
    useSchmoozedYouMatches();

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
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Back button',
      properties: {
        index_of_match: route.params.indexOfMatch,
        screen: 'SchmoozedYou',
        other_user_id: localMatchData?.otherUserProfile?.userId,
      },
    });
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

  const [hasReported, setHasReported] = useState(false);
  const ugcRef = useRef<BottomSheetRef>(null);
  const reportOptionsRef = useRef<BottomSheetRef>(null);
  const verifiedRef = useRef<BottomSheetRef>(null);
  const otherReportOptionsRef = useRef<BottomSheetRef>(null);
  const successMatchRef = useRef<BottomSheetRef>(null);

  const queryClient = useQueryClient();
  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onSuccess: () => {
      const matchId = localMatchData.otherUserProfile.userId;

      reportOptionsRef.current?.dismiss();
      otherReportOptionsRef.current?.dismiss();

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
      setHasReported(true);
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

  const reportProfile = async (reason: string) => {
    if (reason == 'Other') {
      otherReportOptionsRef.current?.present();
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Report Profile',
        properties: {
          otherUserId: localMatchData.otherUserProfile.userId,
          reason,
          screen: 'SchmoozedYou',
        },
      });
      await unmatchMutate({
        userId: localMatchData.otherUserProfile.userId,
        isReport: true,
        reportReason: reason,
        reportedFromFlow: 'match',
      });
    }
  };

  const onReportPress = () => reportOptionsRef.current?.present();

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

  const onDismissReportSheet = () => {
    if (hasReported) {
      navigateToPrevScreen();
    }
  };

  const navigateToMatchProfile = () => {
    navigation.navigate('MatchProfile', {
      chatRoomId: localMatchData.matchDetails.chatroomId,
      userId: localMatchData.otherUserProfile.userId,
      from: 'schmoozedYou',
    });
  };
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

      <BottomSheet ref={otherReportOptionsRef} onDismiss={onDismissReportSheet}>
        <OtherOptionsSheet
          onPressBack={() => otherReportOptionsRef.current?.dismiss()}
          onPressSubmit={reportProfile}
        />
      </BottomSheet>
      <BottomSheet ref={reportOptionsRef} onDismiss={onDismissReportSheet}>
        <ReportOptionsSheetContent
          reportedFromFlow="match"
          onReport={reportProfile}
        />
      </BottomSheet>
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
