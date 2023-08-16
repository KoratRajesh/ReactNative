import {
  AppState,
  Dimensions,
  Linking,
  Modal,
  Platform,
  Pressable,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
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
  ArrowIcon,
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

import {
  useAppAvailabilityStatusQuery,
  useFetchInitData,
  useFetchMemeOfficerData,
  useForceUpdateQuery,
  useInitDataMutation,
  useMatchEquationQuery,
  useScreenshotMemeMutation,
  useSwipeableContent,
  useSwipeContentMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import {
  convertBase100ToHex,
  getCanFetchMoreMatches,
  QueryKeyGenerator,
} from '@utils';

import { borderRadii, colors, dimensions } from '@foundation';
import styles from './styles';

import type { MemeSwipeAction, Props } from './types';
import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import React, { useEffect, useRef, useState } from 'react';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  ComingSoonModal,
  CreateHandleBottomSheet,
} from '../../../UserProfile/screens/UserProfileOverview/components';

import AnimatedLottieView from 'lottie-react-native';
import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { addScreenshotListener } from 'react-native-detector';
import appsFlyer from 'react-native-appsflyer';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

// TODO: remove this context provider later

const MemeSwipeScreen = ({ navigation }: Props) => {
  const createHandleRef = useRef<BottomSheetRef>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[10]) };

  const { mutate: screenshotMutate } = useScreenshotMemeMutation({});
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
      console.log('trackingTime from effect', trackingTime.current);
      trackingTime.current = new Date();
    } else {
      console.log('residualTime from effect', residualTime.current);
      residualTime.current +=
        new Date().getTime() - trackingTime.current.getTime();
    }
  }, [isFocused]);

  const appState = useRef(AppState.currentState);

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

  const { mutateAsync } = useInitDataMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!user || !config) return;
    console.log(user?.verificationState, config?.rejectedModalShown);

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
      console.log('force update', forceUpdate);
      forceUpdateRef.current?.present();
    }
  }, [forceUpdate]);

  const { data: ugcUser } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
  });
  const navigateToAddMemes = (images) => {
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
    const userDidScreenshot = () => {
      if (!data?.list || data.list.length == 0 || !isFocused) return;

      screenshotMutate({
        memeId: data?.list[0].id,
        viewType: 'feed',
      });
    };
    const unsubscribe = addScreenshotListener(userDidScreenshot);
    return () => {
      unsubscribe();
    };
  }, [data, navigation, screenshotMutate, isFocused]);

  useEffect(() => {
    if (
      data &&
      (data?.list.length ?? 0) > 0 &&
      !primitiveStorage.getBoolean(MetaInfoStorageKeys.MemeSwipeFUECompleted)
    ) {
      setTimeout(() => {
        navigation.navigate('MemeSwipeFUE', { showRelate: true });
        primitiveStorage.set(MetaInfoStorageKeys.MemeSwipeFUECompleted, true);
      }, 1000);
    }
  }, [data, navigation]);

  const { data: matchEquationData } = useMatchEquationQuery();

  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      reportOptionsSheetRef.current?.dismiss();
      if (dataList.length <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }

      if (
        getCanFetchMoreMatches(
          MemeSwipeCountManager.swipeCount + 1,
          matchEquationData?.equation ?? [15, 10]
        )
      ) {
        queryClient.invalidateQueries({
          exact: true,
          queryKey: QueryKeyGenerator.MatchUsers(),
        });
      }

      MemeSwipeCountManager.increment();
    },
  });

  const reportOptionsSheetRef = useRef<BottomSheetRef>(null);

  const { width } = useWindowDimensions();

  const onLongPressMeme = (item: MemeSwipeableItem) => {
    if (item.isPromo) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMeme(item);
    memeOptionsSheetRef.current?.present();
  };

  const onPressMeme = (item: MemeSwipeableItem) => {
    const meme = {
      id: item.id,
      shareUrl: item.shareUrl,
      url: item.contentUrl,
      type: item.type,
      bookmark: false,
      isFromFeed: true,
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
    reportOptionsSheetRef.current?.present();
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
              icon={<PlusIcon color={colors.steelBlue} size={dimensions[4]} />}
              onPress={onPressPlusIcon}
            />
          </Show>

          <TopNavIconButton
            icon={
              <Image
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
          <Image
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
        // pressBehaviour="none"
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
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
            });
          }}
        />
      </Modal>
      <Modal transparent animationType="fade" visible={isModalOpen}>
        <Pressable
          style={styles.rejectedModalWrapper}
          onPress={() => {
            setIsModalOpen(false);
          }}
        >
          <View
            style={{
              backgroundColor: colors.white,
              width: '100%',
              padding: 20,
              position: 'absolute',
              bottom: 40,
              alignContent: 'center',
              justifyContent: 'center',
              borderRadius: borderRadii['md'],
              gap: 16,
            }}
          >
            <Show when={!!user}>
              <Image
                source={
                  user && user.userMedia && user?.userMedia.length > 0
                    ? user.userMedia[0].photoUrl
                    : ''
                }
                style={[
                  styles.verificationRejectionImage,
                  {
                    width: width - 80,
                  },
                ]}
              />
            </Show>
            <Image
              source={require('@assets/images/profile-verification-screen/rejected-icon-large.webp')}
              style={{
                height: 40,
                width: 40,
                position: 'absolute',
                top: width - 140,
                right: 40,
                overflow: 'visible',
              }}
            />
            <StyledText
              variant="h4"
              style={{
                textAlign: 'center',
              }}
            >
              Verification Failed!
            </StyledText>
            <StyledText
              variant="b2-m"
              style={{
                textAlign: 'center',
                color: colors.onyx,
              }}
            >
              Your face might not be clear during the verification, OR the
              person in the verification process may not have matched with the
              photos in your profile.
            </StyledText>
            <View>
              <BaseButton
                label="Retry Verification"
                size="lg"
                onPress={() => {
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.VerificationFailedPrompt,
                    eventName: 'Retry Verification Button',
                  });
                  setIsModalOpen(false);
                  navigation.navigate('ProfileVerification', {
                    screen: 'VerificationInstructions',
                  });
                }}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
              }}
            >
              <Pressable
                onPress={() => {
                  setIsModalOpen(false);
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.VerificationFailedPrompt,
                    eventName: 'Upload Photos Button',
                  });
                  navigation.navigate('UserProfile', {
                    screen: 'UserProfileEdit',
                  });
                }}
              >
                <StyledText
                  style={{
                    color: colors.blueTypo,
                  }}
                >
                  Upload new photo
                </StyledText>
              </Pressable>
              <ArrowIcon color={colors.blueTypo} />
            </View>
          </View>
        </Pressable>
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
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataList = data?.list ?? [];
  const queryClient = useQueryClient();
  let backgroundTime = new Date();

  const { data: matchEquationData } = useMatchEquationQuery();
  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      if (dataList.length <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }

      if (
        getCanFetchMoreMatches(
          MemeSwipeCountManager.swipeCount + 1,
          matchEquationData?.equation ?? [15, 10]
        )
      ) {
        queryClient.invalidateQueries({
          exact: true,
          queryKey: QueryKeyGenerator.MatchUsers(),
        });
      }

      MemeSwipeCountManager.increment();
    },
  });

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

  const isEmptyAndLoading = (dataList?.length ?? 0) === 0 && isFetching;

  const { mutateAsync } = useInitDataMutation();

  const { data: config } = useFetchInitData();

  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const swipeHandler = async (args: {
    action: MemeSwipeAction;
    data: MemeSwipeableItem | PromoSwipeableItem;
    shownAt: Date;
  }) => {
    if (config && !config.userAppConfig.appsflyerPostbackSent) {
      appsFlyer.logEvent('first_meme_swipe', {});
      mutateAsync({
        appsflyerPostbackSent: true,
      });
    }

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
