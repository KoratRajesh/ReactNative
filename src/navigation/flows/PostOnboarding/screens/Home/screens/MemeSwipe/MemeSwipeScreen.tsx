import * as Haptics from 'expo-haptics';

import {
  AnalyticsManager,
  EventEnum,
  MemeSwipeCountManager,
  NotificationManager,
} from '@managers';
import { AppState, View } from 'react-native';
import { BottomSheet, BottomSheetRef } from '@components';
import {
  ContentContainer,
  Header,
  MemeCreatorInfoBottomSheet,
  MemeReasonBottomSheet,
  MemeShareSheet,
  MemeSourceInfoBottomSheet,
  MoreOptionsBottomSheet,
  ReportPostBottomSheet,
  ShowOffHumorSheet,
} from './components';
import {
  InterventionQueryData,
  useFetchInitData,
  useMatchEquationQuery,
  useSwipeContentMutation,
  useSwipeableContent,
  // useUploadMemeMutation,
  useUserDetailsQuery,
} from '@hooks';
import { QueryKeyGenerator, getCanFetchMoreMatches } from '@utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Constants from 'expo-constants';
import { MemeShareSheetProvider } from './providers';
import type { MemeSwipeableItem } from '@types';
import Toast from 'react-native-toast-message';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { dimensions } from '@foundation';
import styles from './styles';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import FastImage from 'react-native-fast-image';
// import { NewUserMeme } from '@api/v3/ugc/types';
import { NavigationProp } from './types';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;
// TODO: remove this context provider later

const MemeSwipeScreen = () => {
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { data: hasSignedUpViaEmail = false } = useFetchInitData({
    select: (data) => data.hasSignedUpViaEmail,
  });

  const residualTime = useRef(0);
  const trackingTime = useRef(new Date());

  const isFocused = useIsFocused();
  // const { mutateAsync: memeAddAsync } = useUploadMemeMutation({
  //   onSuccess: () => showAddedMemeToast,
  // });
  const navigation = useNavigation<NavigationProp>();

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

  /**
   * Handle interventions
   * 1. Notification prompt
   *     If user has granted permission, show email security prompt intervention only if user has not signed up via email.
   *     If user has not granted permission, show notification prompt intervention.
   * 2. Edit profile prompt
   */
  const showenEmailSecurityIntervention = useRef(false);
  const handleInterventions = useCallback(async () => {
    if (!config) return;
    const showInterventions = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.ShowMatchRecInterventions
    );
    if (!showInterventions) return;
    primitiveStorage.set(MetaInfoStorageKeys.ShowMatchRecInterventions, false);
    if (config.matchRecCount === 1) {
      const status = await NotificationManager.getPermissionStatus();
      const isPermissionGranted = status === 'GRANTED';
      if (isPermissionGranted) {
        if (!config.editProfileInterventionShownAt && percentComplete < 80) {
          client.setQueryData(
            QueryKeyGenerator.Intervention(),
            (data: InterventionQueryData) => {
              return {
                ...data,
                showEditProfileIntervention: true,
              };
            }
          );
          return;
        } else {
          if (
            !hasSignedUpViaEmail &&
            !showenEmailSecurityIntervention.current
          ) {
            showenEmailSecurityIntervention.current = true;
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showEmailSecurityIntervention: true,
                };
              }
            );
            return;
          }
        }
      } else {
        if (!config.notificationPromptShownAt) {
          client.setQueryData(
            QueryKeyGenerator.Intervention(),
            (data: InterventionQueryData) => {
              return {
                ...data,
                showNotificationIntervention: true,
              };
            }
          );
          return;
        }
      }
    } else if (config.matchRecCount === 2) {
      if (!config.editProfileInterventionShownAt && percentComplete < 80) {
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showEditProfileIntervention: true,
            };
          }
        );
        return;
      } else {
        if (!hasSignedUpViaEmail && !showenEmailSecurityIntervention.current) {
          showenEmailSecurityIntervention.current = true;
          client.setQueryData(
            QueryKeyGenerator.Intervention(),
            (data: InterventionQueryData) => {
              return {
                ...data,
                showEmailSecurityIntervention: true,
              };
            }
          );
          return;
        }
      }
    }
  }, [client, config, hasSignedUpViaEmail, percentComplete]);

  useEffect(() => {
    handleInterventions();
  }, [handleInterventions]);

  const handleAppState = useCallback((status) => {
    if (appState.current.match(/inactive|background/) && status === 'active') {
      appState.current = status;
      trackingTime.current = new Date();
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
    AnalyticsManager.registerScreen('Feed Screen');

    const subscription = AppState.addEventListener('change', handleAppState);

    return () => {
      subscription.remove();
    };
  }, [handleAppState]);

  const [currentMeme, setCurrentMeme] = useState<MemeSwipeableItem | null>();

  const memeOptionsSheetRef = useRef<BottomSheetRef>(null);
  const memeCreatorInfoSheetRef = useRef<BottomSheetRef>(null);
  const memeSourceInfoSheetRef = useRef<BottomSheetRef>(null);

  const memeReasonSheetRef = useRef<BottomSheetRef>(null);
  const memeAddMyProfileInfoRef = useRef<BottomSheetRef>(null);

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
        text1: 'The meme has been reported',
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

  const logFeaturedCreatorEvent = (screen: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeaturedCreatorBS,
      eventName: 'Appeared',
      properties: { screen },
    });
  };
  const onPressAddToMyProfileInfo = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    memeOptionsSheetRef.current?.dismiss();
    memeAddMyProfileInfoRef.current?.present();
  };

  const onPreAddToMyProfile = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    memeOptionsSheetRef.current?.dismiss();
    // const movies: { external_id: number }[] = [];
    // const artists: { external_id: number }[] = [];
    // const tvShows: { external_id: number }[] = [];
    // const user_memes: NewUserMeme[] = [
    //   {
    //     external_tags: {
    //       artists,
    //       movies,
    //       tv_shows: tvShows,
    //     },
    //     publish_sections: [1],
    //     tags: [],
    //     media_type: '',
    //     url: '',
    //     s3_upload_id: '',
    //     cloudinary_public_id: null,
    //   },
    // ];
    showAddedMemeToast();
    // memeAddAsync({ payload: { user_memes } });
  };

  const showAddedMemeToast = () => {
    Toast.show({
      visibilityTime: 4000,
      type: 'previewToast',
      props: {
        text: 'Meme added to your profile',
        onPressPreview: () => {
          setTimeout(() => {
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
              params: {
                scrollToSection: 'memes',
              },
            });
          }, 10);
        },
      },
    });
  };

  const onPressCreatorInfo = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Know more about Featured Creator',
    });
    logFeaturedCreatorEvent('Meme Bottom Sheet');
    memeCreatorInfoSheetRef.current?.present();
  };
  const onTapHandleName = (item: MemeSwipeableItem) => {
    if (item.isPromo) {
      return;
    }
    setCurrentMeme(item);
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeSource,
      eventName: 'Meme card',
      properties: {
        source_type: item.platformName ?? '',
        handle_name: item.handleName,
      },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (item.creatorDetails) {
      logFeaturedCreatorEvent('Meme source');
      memeCreatorInfoSheetRef.current?.present();
    } else {
      memeSourceInfoSheetRef.current?.present();
    }
  };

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
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Report meme button press',
      properties: {
        memeId: currentMeme?.id ?? -1,
      },
    });
    setTimeout(() => {
      queryClient.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
        return {
          playVideo: false,
        };
      });
      reportOptionsSheetRef.current?.present();
    }, 600);
  }, [currentMeme?.id, queryClient]);

  return (
    <MemeShareSheetProvider
      SheetComponent={MemeShareSheet}
      onPreAddToMyProfile={onPreAddToMyProfile}
      onPressInfo={onPressAddToMyProfileInfo}
    >
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.screenBgWrap}>
          <FastImage
            resizeMode="cover"
            source={require('@images/meme-swipe-screen/rays.webp')}
            style={styles.screenBgTop}
          />
          <FastImage
            resizeMode="cover"
            source={require('@images/meme-swipe-screen/floor.webp')}
            style={styles.screenBgBottom}
          />
        </View>
        <Header />
        <View style={styles.contentWrapper}>
          <ContentContainer
            residualTime={residualTime}
            trackingTime={trackingTime}
            closeOptionsBottomSheet={() =>
              memeOptionsSheetRef.current?.dismiss()
            }
            onLongPress={onLongPressMeme}
            onTapHandleName={onTapHandleName}
          />
        </View>
      </View>
      <BottomSheet ref={memeOptionsSheetRef}>
        <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
          <MoreOptionsBottomSheet
            isVideo={currentMeme?.isVideo ?? false}
            item={currentMeme}
            onPreAddToMyProfile={onPreAddToMyProfile}
            onPressCreatorInfo={onPressCreatorInfo}
            onPressInfo={onPressAddToMyProfileInfo}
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
      <BottomSheet ref={memeCreatorInfoSheetRef}>
        <MemeCreatorInfoBottomSheet
          bio={currentMeme?.creatorDetails?.bio ?? ''}
          linkedPlatformId={currentMeme?.creatorDetails?.linkedPlatformId ?? 0}
          profilePhoto={currentMeme?.creatorDetails?.profilePhoto ?? ''}
          rightSwipes={currentMeme?.creatorDetails?.rightSwipes ?? '0'}
          totalMemes={currentMeme?.creatorDetails?.totalMemes ?? '0'}
          handleName={
            currentMeme?.creatorDetails?.handleName ??
            currentMeme?.handleName ??
            ''
          }
          linkedPlatformRedirectUrl={
            currentMeme?.creatorDetails?.linkedPlatformRedirectUrl ?? ''
          }
        />
      </BottomSheet>
      <BottomSheet ref={memeSourceInfoSheetRef}>
        <MemeSourceInfoBottomSheet
          handleName={currentMeme?.handleName ?? ''}
          platformIcon={currentMeme?.platformUrl ?? ''}
          platformInfo={currentMeme?.platformInfo ?? ''}
        />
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
                reason_of_report: reason,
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
      <BottomSheet ref={memeAddMyProfileInfoRef}>
        <ShowOffHumorSheet />
      </BottomSheet>
    </MemeShareSheetProvider>
  );
};

export default MemeSwipeScreen;
