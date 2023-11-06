import { AppState, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';

import {
  Show,
  OutlinedText,
  TopNavIconButton,
  BottomSheetRef,
  BottomSheet,
  PlusIcon,
  Checkbox,
  BookmarkIcon,
} from '@components';
import {
  ContentContainer,
  InviteCard,
  MemeReasonBottomSheet,
  MemeShareSheet,
  MoreOptionsBottomSheet,
  ReportPostBottomSheet,
} from './components';
import { HeaderProfileButton } from '../../components';

import { MemeShareSheetProvider } from './providers';
import { useQueryClient } from '@providers';
import messaging from '@react-native-firebase/messaging';
import {
  InterventionQueryData,
  useAppAvailabilityStatusQuery,
  useFetchInitData,
  useFetchMemeOfficerData,
  useForceUpdateQuery,
  useInitDataMutation,
  useMatchEquationQuery,
  usePendingMatches,
  useSchmoozedYouMatches,
  useSwipeableContent,
  useSwipeContentMutation,
  useUserDetailsPercentComplete,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import { getCanFetchMoreMatches, QueryKeyGenerator } from '@utils';

import { colors, dimensions } from '@foundation';
import styles from './styles';
import Toast from 'react-native-toast-message';

import type { Props } from './types';
import type { InitData, MemeSwipeableItem } from '@types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';

import {
  ComingSoonModal,
  CreateHandleBottomSheet,
} from '../../../UserProfile/screens/UserProfileOverview/components';

import { useIsFocused } from '@react-navigation/native';

import { RejectedVerificationModal } from './components';
import { ForceUpdateIntervention } from '@navigation/flows/PostOnboarding/interventions';
import RejectedPhotoBlocker from '../../../RejectedPhotoBlocker';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

// TODO: remove this context provider later

const MemeSwipeScreen = ({ navigation }: Props) => {
  const createHandleRef = useRef<BottomSheetRef>(null);
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { mutateAsync } = useInitDataMutation();

  const [isBlockerModalVisible, setIsBlockerModalVisible] = useState(false);

  const {
    data: appAvailabilityStatus,
    isLoading: isAppAvailabilityStatusLoading,
  } = useAppAvailabilityStatusQuery({});
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const [comingSoonModalVisible, setComingSoonModalVisible] = useState(false);
  const { data: isUgcEnabled } = useFetchInitData({
    select: (data) => data.isUgcEnabled,
  });

  const residualTime = useRef(0);
  const trackingTime = useRef(new Date());

  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      trackingTime.current = new Date();
      queryClient.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
        return {
          playVideo: true,
        };
      });
    } else {
      residualTime.current +=
        new Date().getTime() - trackingTime.current.getTime();
      queryClient.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
        return {
          playVideo: false,
        };
      });
    }
  }, [isFocused, queryClient]);

  const appState = useRef(AppState.currentState);

  const { percentComplete } = useUserDetailsPercentComplete();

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

  const handleAppState = (status) => {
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
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppState);

    return () => {
      subscription.remove();
    };
  }, []);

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

  const navigateToProfileScreen = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Profile Button',
      properties: {
        screen: 'Feed screen',
      },
    });
  };

  const navigateToMemePreferencesScreen = () => {
    navigation.navigate('MemePreferences', {});
  };

  const navigateToMemeProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'My Memes',
    });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  };

  const { data: forceUpdate } = useForceUpdateQuery();

  const forceUpdateRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    if (forceUpdate && forceUpdate.show) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ForceUpdate,
        eventName: 'Appeared',
      });

      forceUpdateRef.current?.present();
    }
  }, [forceUpdate]);

  useEffect(() => {
    if (user?.shouldForceVerify) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ForceVerifyProfilePrompt,
        eventName: 'Appeared',
      });
    }
  }, [user?.shouldForceVerify]);
  const { data: ugcUser } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
  });
  const navigateToAddMemes = (images) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCPopUp,
      eventName: 'Upload a meme',
    });
    navigation.navigate('UGC', {
      screen: 'MemeTagging',
      params: { images },
    });
  };
  const navigateToCreateHandle = () => {
    createHandleRef.current?.present();
  };

  const onPressPlusIcon = () => {
    if (!ugcUser) {
      return;
    }
    if (ugcUser.type === 'UGC_FEATURED_CREATOR') {
      if (ugcUser.handleName) {
        navigateToMemeProfile();
      } else {
        ugcSheetRef.current?.present();
      }
    } else if (ugcUser.type === 'UGC_NORMAL_CREATOR') {
      if (!config?.ugcTncAccepted) {
        navigation.navigate('UGC', { screen: 'TnC' });
      } else {
        navigateToMemeProfile();
      }
    }
  };

  const [currentMeme, setCurrentMeme] = useState<MemeSwipeableItem | null>();

  const ugcSheetRef = useRef<BottomSheetRef>(null);

  const memeOptionsSheetRef = useRef<BottomSheetRef>(null);

  const memeReasonSheetRef = useRef<BottomSheetRef>(null);

  const { data, isFetching, refetch } = useSwipeableContent();
  const dataList = data?.list ?? [];

  useEffect(() => {
    if (
      data &&
      (data?.list.length ?? 0) > 0 &&
      !!config &&
      !config?.memeFUEShown
    ) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Tutorial Appeared',
      });
      setTimeout(() => {
        navigation.navigate('MemeSwipeFUE', { showRelate: true });
        mutateAsync({ memeFUEShown: true });
        if (!config) return;
        queryClient.setQueryData(
          QueryKeyGenerator.InitData(),
          (prev: InitData) => ({
            ...prev,
            userAppConfig: { ...prev.userAppConfig, memeFUEShown: true },
          })
        );
      }, 1000);
    }
  }, [config, data, mutateAsync, navigation, queryClient]);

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

      if (
        getCanFetchMoreMatches(
          MemeSwipeCountManager.swipeCount + 1,
          matchEquationData?.equation ?? [10, 10]
        )
      ) {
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

  const onPressMeme = (item: MemeSwipeableItem) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Expand meme',
      properties: {
        memeId: item.id,
      },
    });
    const meme = {
      id: item.id,
      shareUrl: item.shareUrl,
      url: item.contentUrl,
      type: item.type,
      bookmark: false,
      isFromFeed: true,
      screen: 'Feed Screen',
    };
    navigation.navigate('Shared', {
      screen: 'SingleMeme',
      params: {
        meme,
        onNavigateBack: (time) => {
          residualTime.current += time;
        },
      },
    });
  };

  const onPressReport = useCallback(() => {
    memeOptionsSheetRef.current?.close();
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
        <View style={styles.header}>
          <HeaderProfileButton onPress={navigateToProfileScreen} />
          <View style={styles.headerText}>
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              SCHMOOZE
            </OutlinedText>
          </View>
          <Show when={!!isUgcEnabled}>
            <>
              <Checkbox
                icon={<BookmarkIcon color={colors.steelBlue} />}
                variant="default"
                onPress={() => console.log('p')}
              />
              <TopNavIconButton
                icon={
                  <PlusIcon color={colors.steelBlue} size={dimensions[5]} />
                }
                onPress={onPressPlusIcon}
              />
            </>
          </Show>

          <TopNavIconButton
            icon={
              <FastImage
                source={require('@assets/images/meme-swipe-screen/sparkles.webp')}
                style={styles.headerIcon}
              />
            }
            onPress={navigateToMemePreferencesScreen}
          />
        </View>

        <View style={styles.contentWrapper}>
          <Show when={!isAppAvailabilityStatusLoading}>
            <Show
              fallback={<InviteCard />}
              when={!!appAvailabilityStatus?.isLaunched}
            >
              <ContentContainer
                residualTime={residualTime}
                setComingSoonModalVisible={setComingSoonModalVisible}
                trackingTime={trackingTime}
                onLongPress={onLongPressMeme}
                onPress={onPressMeme}
              />
            </Show>
          </Show>
        </View>
      </View>
      <BottomSheet ref={ugcSheetRef}>
        <MemeOfficerCard
          navigateToAddMemes={navigateToAddMemes}
          navigateToCreateHandle={navigateToCreateHandle}
          navigateToMemeProfile={navigateToMemeProfile}
          parent="meme swipe"
          user={ugcUser!}
        />
      </BottomSheet>
      <BottomSheet ref={createHandleRef} snapPoints={['100%']}>
        <CreateHandleBottomSheet
          closeBottomSheet={() => createHandleRef.current?.dismiss()}
          onSuccess={() => createHandleRef.current?.dismiss()}
        />
      </BottomSheet>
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
          queryClient.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
            return {
              playVideo: true,
            };
          });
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
      <BottomSheet
        ref={forceUpdateRef}
        enableDismissOnClose={false}
        enableHandlePanningGesture={false}
        enablePanDownToClose={false}
        pressBehaviour="none"
      >
        <ForceUpdateIntervention
          header={forceUpdate?.header ?? ''}
          moreText={forceUpdate?.moreText ?? ''}
        />
      </BottomSheet>
      {/* <Modal
        transparent
        animationType="fade"
        visible={user?.shouldForceVerify ? isFocused : false}
      >
        <PhotoRejectedModal
          onClickEdit={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.ForceVerifyProfilePrompt,
              eventName: 'Edit Profile Button',
            });
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
            });
          }}
        />
      </Modal> */}
      <Modal transparent animationType="fade" visible={isModalOpen}>
        <RejectedVerificationModal
          onClickEdit={() => {
            setIsModalOpen(false);
            AnalyticsManager.logEvent({
              eventType: EventEnum.VerificationFailedPrompt,
              eventName: 'Upload Photos Button',
            });
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
            });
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
            console.log('onClick');
            navigation.navigate('ChatMessages', {
              screen: 'CSChatMessagesList',
            });
          }}
          onClickUploadCallback={() => {
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
            });
          }}
        />
      </Modal>

      <Modal transparent animationType="fade" visible={comingSoonModalVisible}>
        <ComingSoonModal onClose={() => setComingSoonModalVisible(false)} />
      </Modal>
    </MemeShareSheetProvider>
  );
};

export default MemeSwipeScreen;
