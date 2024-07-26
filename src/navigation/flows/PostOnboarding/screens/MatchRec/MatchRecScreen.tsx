import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Keyboard, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  Show,
} from '@components';

import {
  PendingMatchQueryData,
  useBlockUserMutation,
  useFetchInitData,
  useInitDataMutation,
  usePendingMatches,
  useReactToMatchMutation,
  useFetchAvailableItems,
  useFetchOfferProducts,
  useLocalComplimentData,
  useUserDetailsQuery,
  LocalComplimentData,
  useFetchReportReasons,
} from '@hooks';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { colors, dimensions } from '@foundation';
import type { InitData, Interest, MatchReaction } from '@types';
import styles from './styles';

import {
  ComplimentNudgeSheet,
  PopularProfileModal,
  SchmoozedYouSheet,
  UgcProfileSheet,
  VerifiedBottomSheet,
} from './components';
import type { Props, MatchWidget } from './types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { MatchProfile } from '@api/v3/matches/types';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import FastImage from 'react-native-fast-image';
import { PendingMatchCard } from '../../components';
import {
  OtherOptionsSheet,
  ReportOptionsSheetContent,
} from '../ChatMessages/screens/NonCSChatMessagesList/components';
import { StackActions, useFocusEffect } from '@react-navigation/native';
import { PendingMatchRef } from '../../components/profile/PendingMatchCard/types';
import ReportProfileSheets, {
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';

const BACKGROUND = [colors.background.tidalGreen, colors.background.tidalGreen];

const MatchSuggestionsScreen = ({ navigation }: Props) => {
  // this hook is just called here just to prepare the initial empty compliment data
  useLocalComplimentData();
  // this hook is just called here just to fetch the reports data to avoid lag in the report options sheet
  useFetchReportReasons();
  const { top } = useSafeAreaInsets();
  const { width, height } = Dimensions.get('screen');
  const snapPercent = ((width + 44 + 65) * 100) / height;

  const { data: superLikeCount = -1 } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable.superlike,
  });
  const { data: complimentCount = -1 } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable.compliment,
  });

  const { data: userDetails } = useUserDetailsQuery({});

  const { data } = usePendingMatches({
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

  const { data: isOffersFlowEnabled } = useFetchInitData({
    select: (data) => data.isOffersFlowEnabled,
  });

  const { data: localComplimentMeta } = useLocalComplimentData({
    select: (data) => data.meta,
  });

  const initMutation = useInitDataMutation();

  const matchProfileData = matchList.length > 0 ? matchList[0] : null;

  const ugcRef = useRef<BottomSheetRef>(null);
  const schmoozedYouRef = useRef<BottomSheetRef>(null);
  const verifiedRef = useRef<BottomSheetRef>(null);
  const reportOptionsRef = useRef<BottomSheetRef>(null);
  const otherReportOptionsRef = useRef<BottomSheetRef>(null);
  const reportProfileRef = useRef<ReportSheetRef>(null);
  const queryClient = useQueryClient();
  const pengingMatchRef = useRef<PendingMatchRef>(null);
  const complimentNudgeRef = useRef<BottomModalRef>(null);

  const allowBackActionRef = useRef<boolean>(false);

  const [localMatchData, setLocalMatchData] = useState<MatchProfile>();
  const [nudgePrompted, setNudgePrompted] = useState(false);

  const [isPopularModalVisible, setIsPopularModalVisible] = useState(false);
  const openPopularModal = () => setIsPopularModalVisible(true);
  const closePopularModal = () => setIsPopularModalVisible(false);

  const selfProfilePhoto = useMemo(() => {
    if (!localMatchData) return '';
    return localMatchData.otherUserProfile.userMedia[0].photoUrl;
  }, [localMatchData]);

  const { mutate } = useReactToMatchMutation({
    onSuccess: () => {
      const matchData =
        action === 'schmooze' || action === 'superlike'
          ? widgetState?.widgetDetails.reactedSchmooze
          : widgetState?.widgetDetails.reactedSnooze;

      queryClient.setQueryData(QueryKeyGenerator.WidgetData(), () => {
        return { ...matchData };
      });
    },
  });
  const [hasReported, setHasReported] = useState(false);
  const [action, setAction] = useState<MatchReaction | ''>('');

  const navigateBack = useCallback(() => {
    navigation.dispatch(StackActions.pop(1));
  }, [navigation]);
  const { data: hasOffers } = useFetchOfferProducts({
    select: (data) => data.hasOffers,
  });

  const updateInitData = useCallback(() => {
    allowBackActionRef.current = true;
    navigateBack();
    queryClient.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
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
    });
  }, [navigateBack, queryClient]);

  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onMutate: () => {
      Keyboard.dismiss();
      otherReportOptionsRef.current?.dismiss();
      reportOptionsRef.current?.dismiss();
      setHasReported(true);
      const matchId = localMatchData?.otherUserProfile.userId;
      queryClient.setQueryData<PendingMatchQueryData>(
        QueryKeyGenerator.PendingMatches(),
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

  const reportProfile = useCallback(
    (reason: string) => {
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
    },
    [localMatchData?.otherUserProfile.userId, matchProfileData, unmatchMutate]
  );

  // const onReportPress = () => otherReportOptionsRef.current?.present();
  const onReportPress = () => reportProfileRef.current?.openL1Sheet();

  const reactToMatch = useCallback(
    async (type: MatchReaction, flow: 'normal' | 'popular-modal') => {
      if (!config) return;
      if (!config.firstMatchRecShown) {
        initMutation.mutate({
          firstMatchRecShown: true,
        });
      }
      if (localMatchData && flow === 'normal' && type === 'schmooze') {
        if (
          localMatchData.otherUserProfile.popularProfileMeta.isPopularProfile
        ) {
          setNudgePrompted(true);
          AnalyticsManager.logEvent({
            eventType: EventEnum.PopularProfile,
            eventName: 'Appeared',
            properties: {
              type,
              user_id: localMatchData.otherUserProfile.userId,
            },
          });
          openPopularModal();
          return;
        }
      }

      setAction(type);
      if (config && matchProfileData) {
        primitiveStorage.set(
          MetaInfoStorageKeys.LatestReactionOnMatchRec,
          type
        );
        if (type !== 'snooze') {
          const matchRecCount =
            primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ?? 0;
          if (matchRecCount > 2) {
            setTimeout(() => {
              updateInitData();
            }, 2500);
          }
          schmoozedYouRef.current?.present();
          primitiveStorage.set(
            MetaInfoStorageKeys.MatchRecCount,
            (matchRecCount ?? 0) + 1
          );
        } else {
          updateInitData();
        }
        const nudgeShown = localComplimentMeta?.nudgeShown;

        mutate({
          matchId: matchProfileData.otherUserProfile.userId,
          payload: {
            matchReaction: type,
            screenType: 'PENDING_MATCH',
            complimentBuyDropOffNudgeMeta: { nudgeShown: nudgeShown ?? false },
            status: type,
            userActions: { isSuperliked: type === 'superlike' },
            popularProfileNudgeMeta: localMatchData?.otherUserProfile
              .popularProfileMeta.isPopularProfile
              ? {
                  nudgedFor:
                    localMatchData?.otherUserProfile.popularProfileMeta
                      .nudgeFor,
                  nudgePrompted,
                  userAction: nudgePrompted
                    ? flow === 'popular-modal'
                      ? 'REACTED'
                      : 'SKIPPED'
                    : 'NA',
                }
              : undefined,
          },
        });
      }
    },
    [
      config,
      initMutation,
      localComplimentMeta?.nudgeShown,
      localMatchData,
      matchProfileData,
      mutate,
      nudgePrompted,
      updateInitData,
    ]
  );

  const wrapperStyles = { paddingTop: Math.max(top, dimensions[14]) };

  const openUgcSheet = useCallback(() => {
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
  }, [localMatchData]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      allowBackActionRef.current = true;
      navigateBack();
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
  }, [navigateBack, navigation, queryClient]);

  const openVerifiedSheet = () => {
    verifiedRef.current?.present();
  };

  const navigateToSwipeMemes = useCallback(() => {
    allowBackActionRef.current = true;
    navigateBack();
    queryClient.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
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
    });
  }, [navigateBack, queryClient]);

  const onDismissReportSheet = () => {
    if (hasReported) {
      navigateToPrevScreen();
    }
  };
  const onDismissSchmoozedYouSheet = useCallback(() => {
    setTimeout(() => {
      if (
        isOffersFlowEnabled &&
        action === 'superlike' &&
        superLikeCount === 0 &&
        hasOffers
      ) {
        navigation.navigate('Monetization', {
          screen: 'Offer',
          params: { groupType: 'SUPERLIKE', flow: 'EXHAUSTION' },
        });
      }
    }, 1500);
  }, [action, hasOffers, isOffersFlowEnabled, navigation, superLikeCount]);
  const navigateToSupervibe = () => {
    if (!config) return;
    if (localMatchData) {
      closePopularModal();
      setTimeout(() => {
        pengingMatchRef.current?.supervibeMatch();
      }, 100);
    }
  };

  const navigateToCompliment = useCallback(() => {
    if (!config) return;
    if (localMatchData) {
      closePopularModal();
      setTimeout(() => {
        navigation.navigate('Compliment', {
          index: 0,
          section: 'PHOTO_DUMP',
          flow: 'popular-nudge',
          nudgePrompted,
        });
      }, 100);
    }
  }, [config, localMatchData, navigation, nudgePrompted]);

  const handleComplimentNudge = useCallback(() => {
    if (!localComplimentMeta?.nudgeMatchIds) return;
    const showComplimentNudge = localComplimentMeta?.showComplimentNudge;
    const shouldNudge =
      localMatchData?.otherUserProfile.complimentBuyDropOffNudgeMeta
        ?.shouldNudge;
    const hasId = localComplimentMeta?.nudgeMatchIds.has(
      localMatchData?.otherUserProfile.userId ?? -1
    );

    if (showComplimentNudge && shouldNudge && !hasId) {
      complimentNudgeRef.current?.present();
      queryClient.setQueryData(
        QueryKeyGenerator.LocalComplimentData(),
        (prev: LocalComplimentData) => {
          return {
            ...prev,
            meta: { ...prev.meta, nudgeShown: true },
          };
        }
      );
    }
  }, [localComplimentMeta, localMatchData?.otherUserProfile, queryClient]);

  const onPressComplimentNudgeCTA = useCallback(() => {
    complimentNudgeRef.current?.dismiss();
    setTimeout(() => {
      if (complimentCount > 0) {
        navigation.navigate('Compliment', {
          flow: 'normal',
          index: 0,
          nudgePrompted: false,
          section: localComplimentMeta?.complimentSection ?? 'PHOTO_DUMP',
          meta:
            localComplimentMeta?.complimentSection === 'UGC_MEMES'
              ? {
                  meme: localMatchData?.otherUserProfile.ugcUserData
                    .profileUgcMemes[0],
                }
              : undefined,
        });
      } else {
        pengingMatchRef.current?.navigateToPricing('COMPLIMENT');
      }
    }, 500);
  }, [
    complimentCount,
    localComplimentMeta?.complimentSection,
    localMatchData?.otherUserProfile.ugcUserData.profileUgcMemes,
    navigation,
  ]);

  const getCommonItems = useCallback((arr1: Interest[], arr2: Interest[]) => {
    const smallerList = arr1.length <= arr2.length ? arr1 : arr2;
    const largerList = smallerList === arr2 ? arr1 : arr2;
    const idSet = new Set(smallerList.map((item) => item.externalId));
    const commonItems = largerList.filter((item) => idSet.has(item.externalId));
    return commonItems;
  }, []);

  const commonItems = useMemo(() => {
    if (!localMatchData || !userDetails) return { artists: [], watchlist: [] };
    const commonWatchlist = getCommonItems(
      localMatchData.otherUserProfile.watchlist,
      userDetails.watchlist ?? []
    );
    const commonArtists = getCommonItems(
      localMatchData.otherUserProfile.artists,
      userDetails.artists ?? []
    );
    return { artists: commonArtists, watchlist: commonWatchlist };
  }, [getCommonItems, localMatchData, userDetails]);

  const onDismissComplimentNudge = useCallback(() => {
    queryClient.setQueryData(
      QueryKeyGenerator.LocalComplimentData(),
      (prev: LocalComplimentData) => {
        const idSet = new Set(prev?.meta?.nudgeMatchIds);
        idSet.add(localMatchData?.otherUserProfile.userId ?? -1);
        return {
          ...prev,
          meta: {
            ...prev.meta,
            nudgeMatchIds: idSet,
          },
        };
      }
    );
  }, [localMatchData?.otherUserProfile.userId, queryClient]);

  useEffect(() => {
    if (matchProfileData) {
      setLocalMatchData(matchProfileData);
    }
  }, [matchProfileData]);

  useFocusEffect(() => {
    handleComplimentNudge();
  });

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      // Prevent default behavior of leaving the screen
      if (
        e.data.action.type === 'GO_BACK' &&
        matchList.length > 0 &&
        !allowBackActionRef.current
      ) {
        e.preventDefault();
      }
      queryClient.setQueryData(
        QueryKeyGenerator.MemeVideoPlay(),
        (prevData: VideoPlayQueryData) => {
          return {
            ...prevData,
            playVideo: true,
          };
        }
      );

      onDismissSchmoozedYouSheet();
      // Prompt the user before leaving the screen
    });
    return listener;
  }, [navigation, matchList, queryClient, onDismissSchmoozedYouSheet]);

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={BACKGROUND} screenName="Match Suggestion screen">
        <View style={styles.wrapper}>
          <View style={[styles.headerWrapper, wrapperStyles]}>
            <View style={[styles.topHearts, { top: top }]}>
              <FastImage
                source={require('@images/match-recommendation-screen/hearts.webp')}
                style={styles.image}
              />
            </View>
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              #profilerec
            </OutlinedText>
          </View>
          <Show when={!!matchProfileData}>
            <PendingMatchCard
              ref={pengingMatchRef}
              isOnTop
              data={matchProfileData!}
              openUgcSheet={openUgcSheet}
              openVerifiedSheet={openVerifiedSheet}
              profileNudgePrompted={nudgePrompted}
              variant="green"
              switchToCustomState={
                widgetState?.widgetDetails.reactedSchmooze?.switchToCustomState
              }
              onAction={(type) => reactToMatch(type, 'normal')}
              onReportPress={onReportPress}
            />
          </Show>
        </View>
        <Modal transparent animationType="fade" visible={isPopularModalVisible}>
          <PopularProfileModal
            uri={selfProfilePhoto}
            userId={localMatchData?.otherUserProfile.userId ?? 0}
            metaText={{
              body:
                localMatchData?.otherUserProfile.popularProfileMeta.body ?? '',
              header:
                localMatchData?.otherUserProfile.popularProfileMeta.nudgeFor ===
                'SUPERLIKE'
                  ? 'Supervibe and stand out'
                  : 'Compliment and stand out',
            }}
            onPressCompliment={navigateToCompliment}
            onPressSupervibe={navigateToSupervibe}
            onDismiss={() => {
              closePopularModal();
              setTimeout(() => {
                reactToMatch('schmooze', 'popular-modal');
              }, 100);
            }}
          />
        </Modal>
      </ScreenFrame>
      <BottomSheet
        ref={ugcRef}
        snapPoints={[`${snapPercent}%`]}
        backgroundComponent={({ ...props }) => (
          <UgcProfileSheet
            imageSource={selfProfilePhoto}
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
              screen: 'PoseVerificationInstructions',
            });
          }}
        />
      </BottomSheet>
      <BottomSheet
        ref={schmoozedYouRef}
        autoClose={false}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
      >
        <SchmoozedYouSheet
          action={action}
          metaText={`It's their turn now!`}
          name={localMatchData ? localMatchData.otherUserProfile.firstName : ''}
          photoUrl={selfProfilePhoto}
          userId={localMatchData ? localMatchData.otherUserProfile.userId : -1}
          navigateToSwipeMemes={
            (primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ??
              0) <= 2
              ? navigateToSwipeMemes
              : undefined
          }
        />
      </BottomSheet>

      <ReportProfileSheets
        ref={reportProfileRef}
        flow="match"
        reportProfile={reportProfile}
      />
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
      <BottomModal
        ref={complimentNudgeRef}
        onDismiss={onDismissComplimentNudge}
      >
        <ComplimentNudgeSheet
          commonItems={commonItems}
          selfProfilePhoto={selfProfilePhoto}
          onPressCompliment={onPressComplimentNudgeCTA}
        />
      </BottomModal>
    </BottomSheetProvider>
  );
};

export default MatchSuggestionsScreen;
