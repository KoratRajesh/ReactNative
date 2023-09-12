import {
  AppState,
  Dimensions,
  Linking,
  Modal,
  Platform,
  View,
} from 'react-native';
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
  StyledText,
  BaseButton,
} from '@components';
import {
  CardStack,
  InviteCard,
  MatchWidget,
  MatchWidgetVisibilityDetector,
  MemeLoadingFallback,
  MemeShareSheet,
  MoreOptionsBottomSheet,
  ReportPostBottomSheet,
} from './components';
import { HeaderProfileButton, PhotoRejectedModal } from '../../components';

import { MemeShareSheetProvider, useMemeShareSheet } from './providers';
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
  useScreenshotMemeMutation,
  useSwipeableContent,
  useSwipeContentMutation,
  useUserDetailsPercentComplete,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import {
  convertBase100ToHex,
  getCanFetchMoreMatches,
  QueryKeyGenerator,
} from '@utils';

import { colors, dimensions } from '@foundation';
import styles from './styles';
import Toast from 'react-native-toast-message';

import type { MemeSwipeAction, Props } from './types';
import type { InitData, MemeSwipeableItem, PromoSwipeableItem } from '@types';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';

import {
  ComingSoonModal,
  CreateHandleBottomSheet,
} from '../../../UserProfile/screens/UserProfileOverview/components';

import AnimatedLottieView from 'lottie-react-native';
import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { addScreenshotListener } from 'react-native-detector';

import { RejectedVerificationModal } from './components';
import appsFlyer from 'react-native-appsflyer';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

// TODO: remove this context provider later

const MemeSwipeScreen = ({ navigation }: Props) => {
  const createHandleRef = useRef<BottomSheetRef>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { mutateAsync } = useInitDataMutation();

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
    } else {
      residualTime.current +=
        new Date().getTime() - trackingTime.current.getTime();
    }
  }, [isFocused]);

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
  }, [config, user, mutateAsync]);

  const navigateToProfileScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Profile Button',
    });
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  };

  const navigateToMemePreferencesScreen = () => {
    navigation.navigate('MemePreferences');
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

  const { data: ugcUser } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
  });
  const navigateToAddMemes = (images) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCPopUp,
      eventName: 'Upload a meme',
    });
    navigation.navigate('UGC', {
      screen: 'AddTag',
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
  const queryClient = useQueryClient();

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
      console.log('mutatting');

      reportOptionsSheetRef.current?.dismiss();
      memeOptionsSheetRef.current?.dismiss();
      Toast.show({
        type: 'warningToast',
        text1: 'Meme has been reported. Appropriate action will be taken',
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
          queryKey: QueryKeyGenerator.SchmoozedYouMatches(),
        });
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
          console.log('time', residualTime.current);
        },
      },
    });
  };

  const onPressReport = () => {
    memeOptionsSheetRef.current?.close();
    setTimeout(() => {
      reportOptionsSheetRef.current?.present();
    }, 600);
  };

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
            <TopNavIconButton
              icon={<PlusIcon color={colors.steelBlue} size={dimensions[5]} />}
              onPress={onPressPlusIcon}
            />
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
      <BottomSheet ref={reportOptionsSheetRef}>
        <ReportPostBottomSheet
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
        <View
          style={{
            padding: 16,
            gap: dimensions[2],
          }}
        >
          <StyledText variant="h4">Why am I seeing this meme?</StyledText>
          <FastImage
            source={require('@images/meme-swipe-screen/confused.jpg')}
            style={{
              width: Dimensions.get('screen').width - 20,
              height: Dimensions.get('screen').width - 20,
              borderRadius: 12,
              alignSelf: 'center',
            }}
          />
          <LinearGradient
            style={styles.memeReasonWrapper}
            colors={[
              colors.transparent,
              colors.black + convertBase100ToHex(60),
              colors.black + convertBase100ToHex(80),
              colors.black,
            ]}
          >
            <StyledText style={{ color: colors.white }}>
              Our algorithm curates memes that you might like based on the type
              of memes you have right swiped in the past, current trends, and
              what others with similar preferences are liking.
            </StyledText>
          </LinearGradient>
        </View>
      </BottomSheet>
      <BottomSheet
        ref={forceUpdateRef}
        enableDismissOnClose={false}
        enableHandlePanningGesture={false}
        enablePanDownToClose={false}
        pressBehaviour="none"
      >
        <ForceUpdateBottomSheetContent
          header={forceUpdate?.header ?? ''}
          moreText={forceUpdate?.moreText ?? ''}
        />
      </BottomSheet>
      <Modal
        transparent
        animationType="fade"
        visible={user?.shouldForceVerify ? isFocused : false}
      >
        <PhotoRejectedModal
          onClickEdit={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.VerificationFailedPrompt,
              eventName: 'Edit Profile Button',
            });
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
            });
          }}
        />
      </Modal>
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
              screen: 'VerificationInstructions',
            });
          }}
          onClose={() => {
            setIsModalOpen(false);
          }}
        />
      </Modal>

      <Modal transparent animationType="fade" visible={comingSoonModalVisible}>
        <ComingSoonModal onClose={() => setComingSoonModalVisible(false)} />
      </Modal>
    </MemeShareSheetProvider>
  );
};

const ForceUpdateBottomSheetContent = ({ header, moreText }) => {
  const openStore = () => {
    Linking.openURL(
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/in/app/schmooze/1551217274'
        : 'https://play.google.com/store/apps/details?id=com.schmoozeapps.schmooze'
    );
  };

  return (
    <View
      style={{
        justifyContent: 'center',

        flexDirection: 'column',
        alignItems: 'center',
        flex: 1,
        width: '100%',
        padding: dimensions[4],
        gap: dimensions[3],
      }}
    >
      <OutlinedText variant="h2-pro">Update Now!</OutlinedText>
      <AnimatedLottieView
        autoPlay
        source={require('@assets/lottie/common/force-update.json')}
        style={{ height: 200, width: 200 }}
      />
      <StyledText variant="h4">{header}</StyledText>
      <StyledText
        style={{ textAlign: 'center', color: colors.onyx }}
        variant="b2-m"
      >
        {moreText}
      </StyledText>
      <View
        style={{
          width: Dimensions.get('screen').width - 40,
          marginTop: dimensions[4],
        }}
      >
        <BaseButton label={'Update Schmooze'} size="lg" onPress={openStore} />
      </View>
    </View>
  );
};

const ContentContainer = ({
  onLongPress,
  onPress,
  residualTime,
  trackingTime,
  setComingSoonModalVisible,
}: {
  onLongPress: (item: MemeSwipeableItem) => void;
  onPress: (item: MemeSwipeableItem) => void;
  residualTime: React.MutableRefObject<number>;
  trackingTime: React.MutableRefObject<Date>;
  setComingSoonModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { mutate: screenshotMutate } = useScreenshotMemeMutation({});
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataList = data?.list ?? [];
  const queryClient = useQueryClient();
  let backgroundTime = new Date();

  const {
    data: matchEquationData,

    isFetching: matchEquationFetching,
  } = useMatchEquationQuery();
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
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
          queryKey: QueryKeyGenerator.SchmoozedYouMatches(),
        });
        queryClient.invalidateQueries({
          exact: true,
          queryKey: QueryKeyGenerator.PendingMatches(),
        });
      }

      MemeSwipeCountManager.increment();
    },
  });
  const isFocused = useIsFocused();
  useEffect(() => {
    const userDidScreenshot = () => {
      if (!data?.list || data.list.length == 0 || !isFocused) return;

      screenshotMutate({
        memeId: data?.list[0].id,
        viewType: 'feed',
      });
      const meme = data.list[0];
      showMemeShareSheet({
        id: meme.id,
        shareUrl: meme.shareUrl,
        type: meme.type,
        screen: 'Feed Screen',
      });
    };
    const unsubscribe = addScreenshotListener(userDidScreenshot);
    return () => {
      unsubscribe();
    };
  }, [data, screenshotMutate, isFocused, showMemeShareSheet]);

  const registerAdEventForMemeSwipe = () => {
    if (config && !config.adEvents['First Meme Swipe']) {
      AnalyticsManager.registerAppsflyerEventForAttribution('First Meme Swipe');
      AnalyticsManager.registerAdsEvent('first_meme_swipe');
      mutateAsync({
        adEvents: {
          ...config.adEvents,
          'First Meme Swipe': true,
        },
      });
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (prev: InitData) => {
          return {
            ...prev,
            userAppConfig: {
              ...prev.userAppConfig,
              adEvents: {
                ...prev.userAppConfig.adEvents,
                'First Meme Swipe': true,
              },
            },
          };
        }
      );
      if (user?.gender === 'Female') {
        AnalyticsManager.registerAdsEvent('female_first_meme_swipe');
        mutateAsync({
          adEvents: {
            ...config.adEvents,
            'Female First Meme Swipe': true,
          },
        });
        queryClient.setQueryData(
          QueryKeyGenerator.InitData(),
          (prev: InitData) => {
            return {
              ...prev,
              userAppConfig: {
                ...prev.userAppConfig,
                adEvents: {
                  ...prev.userAppConfig.adEvents,
                  'Female First Meme Swipe': true,
                },
              },
            };
          }
        );
      }
    }
  };

  const appState = useRef(AppState.currentState);

  AppState.addEventListener('change', (status) => {
    if (appState.current.match(/inactive|background/) && status === 'active') {
      appState.current = status;

      if (new Date().getTime() - backgroundTime.getTime() > 1000 * 60 * 2) {
        queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
        queryClient.invalidateQueries({
          queryKey: QueryKeyGenerator.SwipeableMemes(),
        });
      }
    } else if (appState.current.match(/active/) && status === 'background') {
      backgroundTime = new Date();
      appState.current = status;
    }
  });

  const isEmptyAndLoading =
    ((dataList?.length ?? 0) === 0 && isFetching) || matchEquationFetching;

  const { data: user } = useUserDetailsQuery();

  const { mutateAsync } = useInitDataMutation();

  const swipeHandler = async (args: {
    action: MemeSwipeAction;
    data: MemeSwipeableItem | PromoSwipeableItem;
    shownAt: Date;
  }) => {
    if (config && !config.appsflyerPostbackSent) {
      appsFlyer.logEvent('first_meme_swipe', {});
      mutateAsync({
        appsflyerPostbackSent: true,
      });
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (prevData: InitData) => {
          return {
            ...prevData,
            userAppConfig: {
              ...prevData.userAppConfig,
              appsflyerPostbackSent: true,
            },
          };
        }
      );
    }

    registerAdEventForMemeSwipe();

    const time =
      residualTime.current +
      (new Date().getTime() - trackingTime.current.getTime());
    const timeInSec = time / 1000;
    residualTime.current = 0;
    trackingTime.current = new Date();

    switch (args.action) {
      // TODO: Handle bookmark case.
      case 'SCHMOOZE':
      case 'SNOOZE':
      case 'RELATE':
        mutate({
          action:
            args.action === 'SCHMOOZE'
              ? 'right'
              : args.action === 'RELATE'
              ? 'relate'
              : 'left',
          bucket: args.data.bucket,
          isPromoItem: args.data.isPromo,
          memeId: args.data.id,
          meta: args.data.meta,
          screenTime: timeInSec,
          tags: args.data.tags,
        });
        break;

      case 'SHARE':
        if (!args.data.isPromo) {
          showMemeShareSheet({
            id: args.data.id,
            shareUrl: args.data.shareUrl,
            type: args.data.type,
            screen: 'Feed Screen',
          });
        }
        break;
    }
  };

  // TODO: Add error fallback
  return (
    <>
      <MatchWidgetVisibilityDetector>
        <MatchWidget memeSwipeCount={MemeSwipeCountManager.swipeCount} />
      </MatchWidgetVisibilityDetector>
      <Show when={!isError}>
        <Show fallback={<MemeLoadingFallback />} when={!isEmptyAndLoading}>
          <CardStack
            list={dataList}
            setComingSoonModalVisible={setComingSoonModalVisible}
            onLongPress={onLongPress}
            onPress={onPress}
            onSharePress={showMemeShareSheet}
            onSwipe={swipeHandler}
          />
        </Show>
      </Show>
    </>
  );
};

export default MemeSwipeScreen;
