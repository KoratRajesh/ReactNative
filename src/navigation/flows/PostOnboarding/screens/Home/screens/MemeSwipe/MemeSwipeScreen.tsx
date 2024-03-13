import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';

import { BottomSheetRef, BottomSheet } from '@components';
import {
  ContentContainer,
  Header,
  MemeReasonBottomSheet,
  MemeShareSheet,
  MoreOptionsBottomSheet,
  ReportPostBottomSheet,
} from './components';

import { MemeShareSheetProvider } from './providers';
import { useQueryClient } from '@providers';
import messaging from '@react-native-firebase/messaging';
import {
  InterventionQueryData,
  useFetchInitData,
  useInitDataMutation,
  useMatchEquationQuery,
  usePendingMatches,
  useSchmoozedYouMatches,
  useSwipeableContent,
  useSwipeContentMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import { getCanFetchMoreMatches, QueryKeyGenerator } from '@utils';

import { dimensions } from '@foundation';
import styles from './styles';
import Toast from 'react-native-toast-message';

import type { Props } from './types';
import type { InitData, MemeSwipeableItem } from '@types';

import { useIsFocused } from '@react-navigation/native';

import { RejectedVerificationModal } from './components';

import RejectedPhotoBlocker from '../../../RejectedPhotoBlocker';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

// TODO: remove this context provider later

const MemeSwipeScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { mutateAsync } = useInitDataMutation();

  const [isBlockerModalVisible, setIsBlockerModalVisible] = useState(false);

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const residualTime = useRef(0);
  const trackingTime = useRef(new Date());

  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      trackingTime.current = new Date();
    } else {
      residualTime.current +=
        new Date().getTime() - trackingTime.current.getTime();
    }
  }, [isFocused]);
  const appState = useRef(AppState.currentState);

  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  const client = useQueryClient();

  // TODO: change it with usePendingMatches and useSchmoozedYouMatches
  const { data: pendingMatches } = usePendingMatches({
    select: (data) => data.pendingMatchList,
  });

  const { data: schmoozedYouMatches } = useSchmoozedYouMatches();

  const matchList = useMemo(() => {
    if (!schmoozedYouMatches) return [];
    return schmoozedYouMatches.pages.flatMap(
      (page) => page.schmoozedYouMatches
    );
  }, [schmoozedYouMatches]);

  useEffect(() => {
    if (config?.firstMatchShown || config?.firstSchmoozedYouShown) {
      if (!config) return;
      messaging()
        .hasPermission()
        .then((status) => {
          if (status === messaging.AuthorizationStatus.DENIED) {
            if (!config.notificationInterventionShownAt) {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showNotificationIntervention: true,
                  };
                }
              );
              mutateAsync({
                notificationInterventionShownAt: new Date().getTime(),
              });
              client.setQueryData(
                QueryKeyGenerator.InitData(),
                (data: InitData) => {
                  if (!data) {
                    return;
                  }
                  return {
                    ...data,
                    userAppConfig: {
                      ...data.userAppConfig,
                      notificationInterventionShownAt: new Date().getTime(),
                    },
                  };
                }
              );
            }
          } else if (percentComplete < 70) {
            if (!config.editProfileInterventionShownAt) {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showEditProfileIntervention: true,
                  };
                }
              );
              mutateAsync({
                editProfileInterventionShownAt: new Date().getTime(),
              });
              client.setQueryData(
                QueryKeyGenerator.InitData(),
                (data: InitData) => {
                  if (!data) {
                    return;
                  }
                  return {
                    ...data,
                    userAppConfig: {
                      ...data.userAppConfig,
                      editProfileInterventionShownAt: new Date().getTime(),
                    },
                  };
                }
              );
            }
          }
        });
    }
  }, [
    client,
    config,
    isFocused,
    pendingMatches?.length,
    matchList.length,
    mutateAsync,
    percentComplete,
  ]);

  const handleAppState = useCallback((status) => {
    if (appState.current.match(/inactive|background/) && status === 'active') {
      appState.current = status;
      trackingTime.current = new Date();
      // console.log('invalidate');
      // if (new Date().getTime() - backgroundTime.getTime() > 1000 * 60 * 2) {
      //   queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
      //   queryClient.invalidateQueries({
      //     queryKey: QueryKeyGenerator.SwipeableMemes(),
      //   });
      // }
    } else if (
      appState.current === 'active' &&
      (status === 'background' || status === 'inactive')
    ) {
      // backgroundTime = new Date();
      appState.current = status;
      residualTime.current +=
        new Date().getTime() - trackingTime.current.getTime();
    }
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppState);

    return () => {
      subscription.remove();
    };
  }, [handleAppState]);

  const { data: user } = useUserDetailsQuery();

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!user || !config) return;

    if (
      !!user &&
      user.verificationState === 'REJECTED' &&
      !!config &&
      !config.rejectedModalShown &&
      !user.hasAnySuccessfulProfileVerification
    ) {
      mutateAsync({ rejectedModalShown: true });
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationFailedPrompt,
        eventName: 'Appeared',
      });
      setIsModalOpen(true);
    }
    if (
      ['PARTIAL_HUMAN_FACE', 'NO_HUMAN_FACE', 'REJECTED'].includes(
        user.humanFaceReviewState
      )
    ) {
      setIsBlockerModalVisible(true);
      // navigation.navigate('RejectedPhotoBlocker');
    } else {
      setIsBlockerModalVisible(false);
    }
  }, [config, user, mutateAsync, navigation]);

  const [currentMeme, setCurrentMeme] = useState<MemeSwipeableItem | null>();

  const memeOptionsSheetRef = useRef<BottomSheetRef>(null);

  const memeReasonSheetRef = useRef<BottomSheetRef>(null);

  const { data, isFetching, refetch } = useSwipeableContent();
  const dataList = useMemo(() => {
    if (!data) return [];
    return data.list;
  }, [data]);

  const { data: matchEquationData } = useMatchEquationQuery();

  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      reportOptionsSheetRef.current?.dismiss();
      memeOptionsSheetRef.current?.dismiss();
      Toast.show({
        type: 'warningToast',
        text1: 'You have reported this meme',
      });
      if (dataList.length <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }
      const isEquationSatisfied = getCanFetchMoreMatches(
        MemeSwipeCountManager.swipeCount + 1,
        matchEquationData?.equation ?? [10, 10]
      );

      if (isEquationSatisfied) {
        queryClient.invalidateQueries({
          exact: true,
          queryKey: QueryKeyGenerator.PendingMatches(),
        });
      }

      MemeSwipeCountManager.increment();
    },
  });

  const reportOptionsSheetRef = useRef<BottomSheetRef>(null);

  const onLongPressMeme = (item: MemeSwipeableItem) => {
    if (item.isPromo) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMeme(item);
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Appeared',
      properties: {
        memeId: item.id,
      },
    });
    memeOptionsSheetRef.current?.present();
  };

  const onPressReport = useCallback(() => {
    memeOptionsSheetRef.current?.dismiss();
    setTimeout(() => {
      queryClient.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
        return {
          playVideo: false,
        };
      });
      reportOptionsSheetRef.current?.present();
    }, 600);
  }, [queryClient]);

  useEffect(() => {
    AnalyticsManager.registerScreen('Feed Screen');
  }, []);

  return (
    <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
      <View style={[styles.wrapper, wrapperStyle]}>
        <Header />
        <View style={styles.contentWrapper}>
          <ContentContainer
            residualTime={residualTime}
            trackingTime={trackingTime}
            closeOptionsBottomSheet={() =>
              memeOptionsSheetRef.current?.dismiss()
            }
            onLongPress={onLongPressMeme}
          />
        </View>
      </View>
      <BottomSheet ref={memeOptionsSheetRef}>
        <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
          <MoreOptionsBottomSheet
            item={currentMeme}
            onPressReport={onPressReport}
            onPresShare={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              memeOptionsSheetRef.current?.dismiss();
            }}
            onPressMemeReason={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              memeOptionsSheetRef.current?.dismiss();
              memeReasonSheetRef.current?.present();
            }}
          />
        </MemeShareSheetProvider>
      </BottomSheet>
      <BottomSheet
        ref={reportOptionsSheetRef}
        onDismiss={() => {
          queryClient.setQueryData(
            QueryKeyGenerator.MemeVideoPlay(),
            (prev: VideoPlayQueryData) => {
              return {
                ...prev,
                playVideo: true,
              };
            }
          );
        }}
      >
        <ReportPostBottomSheet
          closeSheet={() => reportOptionsSheetRef.current?.dismiss()}
          memeTags={currentMeme?.tags}
          onReport={(reason) => {
            reportOptionsSheetRef.current?.dismiss();
            memeOptionsSheetRef.current?.dismiss();
            const time =
              residualTime.current +
              (new Date().getTime() - trackingTime.current.getTime());
            const timeInSec = time / 1000;
            residualTime.current = 0;
            trackingTime.current = new Date();
            AnalyticsManager.logEvent({
              eventType: EventEnum.MemeBottomSheet,
              eventName: 'Report meme reason?',
              properties: {
                memeId: currentMeme?.id ?? -1,
              },
            });
            if (!currentMeme) return;
            mutate({
              action: 'report',
              bucket: currentMeme?.bucket,
              isPromoItem: currentMeme?.isPromo,
              memeId: currentMeme?.id,
              meta: currentMeme?.meta,
              screenTime: timeInSec,
              tags: currentMeme?.tags,
              reportReason: reason,
            });
          }}
        />
      </BottomSheet>
      <BottomSheet ref={memeReasonSheetRef}>
        <MemeReasonBottomSheet />
      </BottomSheet>
      <Modal transparent animationType="fade" visible={isModalOpen}>
        <RejectedVerificationModal
          onClickEdit={() => {
            setIsModalOpen(false);
            setTimeout(() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.VerificationFailedPrompt,
                eventName: 'Upload Photos Button',
              });
              navigation.navigate('UserProfile', {
                screen: 'UserProfileEdit',
                params: { incognitoStatus: false },
              });
            }, 500);
          }}
          onClickVerify={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.VerificationFailedPrompt,
              eventName: 'Retry Verification Button',
            });
            setIsModalOpen(false);
            navigation.navigate('ProfileVerification', {
              screen: 'PoseVerificationInstructions',
            });
          }}
          onClose={() => {
            setIsModalOpen(false);
          }}
        />
      </Modal>
      <Modal
        animationType="fade"
        visible={isBlockerModalVisible ? isFocused : false}
      >
        <RejectedPhotoBlocker
          onClickChallengeDismiss={() => {
            setIsBlockerModalVisible(false);
          }}
          onClickCustomerSupport={() => {
            navigation.navigate('ChatMessages', {
              screen: 'CSChatMessagesList',
            });
          }}
          onClickIncognitoCallback={() => {
            navigation.navigate('UserProfile', {
              screen: 'UserProfileIncognito',
            });
          }}
          onClickUploadCallback={() => {
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
              params: { incognitoStatus: false },
            });
          }}
        />
      </Modal>
    </MemeShareSheetProvider>
  );
};

export default MemeSwipeScreen;
