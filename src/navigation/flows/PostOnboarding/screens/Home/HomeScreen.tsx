/**
 * TODO: Move the screen components from `screens` directory to `tabs` and rename every
 * screen from XXScreen to XXTabScreen.
 */

import {
  AIBotFlow,
  ChatListScreen,
  MemeSwipeScreen,
  SchmoozedYouMatchesScreen,
} from './screens';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
} from '@components';
import {
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import {
  ChatInterventionContent,
  EditProfileIntervention,
  NotificationIntervention,
  RatingReviewAnswerContent,
  RatingReviewInterventionContent,
  UpdateProfileIntervention,
} from '../../interventions';
import {
  EmailSuccessSheet,
  MailNotificationPromptSheet,
  ReferredModal,
  SecureEmailSheet,
} from '../../components';
import type { HomeScreenTabParamList, Props } from './types';
import {
  InterventionQueryData,
  useAIBotFeatureQuery,
  // useAuth,
  useChatListQuery,
  useFetchInitData,
  useInitDataMutation,
  useInterventionDataQuery,
  useMemeSeedsQueryV2,
  usePaginatedMemeInsightsQuery,
  useSchmoozedYouCache,
  useUserDetailsQuery,
} from '@hooks';
import { TabBar, TabBarProps, VerifiedFilterModal } from './components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Constants from 'expo-constants';
import { InitData } from '@types';
import { MemePersonalityInsights } from '..';
import { Modal, Platform } from 'react-native';
import { PauseModeModal } from '@navigation/flows/Common';
import { PreferenceTypes } from '../Preferences/types';
import { getDeviceKey, QueryKeyGenerator } from '@utils';
import styles from './styles';
import { useIsFocused } from '@react-navigation/native';
import { useLocation } from '@navigation/flows/Blockers/hooks';
import { useQueryClient } from '@providers';
import Purchases, { PurchasesConfiguration } from 'react-native-purchases';
//TODO move these to .env
const REVENUECAT_API_KEY_IOS = 'appl_raexAegWvEmnCafEdqNmNjmxayn';
const REVENUECAT_API_KEY_ANDROID = 'goog_MNpAeHMKkAUIZxtGpLhtlVoHiuS';
const HomeScreenTabs = createBottomTabNavigator<HomeScreenTabParamList>();

const tabBarOptions: BottomTabNavigationOptions = {
  headerShown: false,
  freezeOnBlur: true,
  tabBarStyle: { display: 'none' },
};

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const HomeScreen = ({ navigation }: Props) => {
  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });
  const { data: userData } = useUserDetailsQuery();
  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });
  // For setting initial visit counter for SchmoozedYouMatches
  useSchmoozedYouCache();

  const [showPauseModal, setShowPauseModal] = useState(false);

  const isFocused = useIsFocused();

  const notificationInterventionRef = useRef<BottomSheetRef>(null);
  const { data: hasSignedUpViaEmail = false } = useFetchInitData({
    select: (data) => data.hasSignedUpViaEmail,
  });
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      isResetOperationPending: data.isResetOperationPending,
      emailNotificationMeta: data.emailNotificationMeta,
    }),
  });

  const { data: aiBotData } = useAIBotFeatureQuery({});
  const { mutateAsync } = useInitDataMutation({});

  const { data: insightsData } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const lastPage = insightsData?.pages?.length
    ? insightsData.pages[insightsData.pages.length - 1]
    : undefined;
  const firstInsightGenerated = lastPage?.firstInsightGenerated;

  const ratingReviewRef = useRef<BottomSheetRef>(null);

  const textReviewRef = useRef<BottomSheetRef>(null);
  const secureEmailSheetRef = useRef<BottomSheetRef>(null);
  const successSheetRef = useRef<BottomSheetRef>(null);
  const mailPromptSheetRef = useRef<BottomSheetRef>(null);
  const verifiedRef = useRef<BottomModalRef>(null);
  const checkMemeVibeSeedsRef = useRef<boolean>(true);

  const [reason, setReason] = useState('');
  const [successEmailText, setSuccessEmailText] = useState({
    header: '',
    body: '',
  });
  const [mailPromptData, setMailPromptData] = useState({
    icon: '',
    label: '',
  });
  const [verifiedModalData, setVerifiedModalData] = useState({
    name: '',
    photoUrl: '',
  });

  const [showChatIntervention, setShowChatIntervention] = useState(false);

  const [editProfileModal, setEditProfileModal] = useState(false);
  const [isMemeSwipesEditModalOpen, setIsMemeSwipesEditModalOpen] =
    useState(false);

  const client = useQueryClient();

  const [isReferralModalVisible, setIsReferralModalVisible] = useState({
    title: '',
    showModal: false,
    item_type: '',
    body: '',
  });

  const { data: interventionData } = useInterventionDataQuery();
  const onDismissRatingReview = () => {
    ratingReviewRef.current?.dismiss();
  };

  const onSelectOtherReasonRatingModal = (reason: string) => {
    setReason(reason);
    textReviewRef.current?.present();
  };

  const { userRegion, locationPromptMeta } = useLocation();

  const onPressBack = (shouldDismiss: boolean) => {
    if (shouldDismiss) {
      ratingReviewRef.current?.dismiss();
    }
    setTimeout(
      () => {
        textReviewRef.current?.dismiss();
      },
      shouldDismiss ? 500 : 0
    );
  };

  const { data: categorySeeds = [], isSuccess } = useMemeSeedsQueryV2({
    select: (data) => data.data.memeVibeSeeds,
  });
  const selectedTopicsCount = useMemo(() => {
    if (!categorySeeds) return 0;
    return categorySeeds
      .flatMap((item) => item.topics)
      .filter((seed) => seed.isFollowed).length;
  }, [categorySeeds]);

  useEffect(() => {
    if (
      !checkMemeVibeSeedsRef.current &&
      userAppConfig &&
      userAppConfig?.memeVibeModalShown &&
      isSuccess &&
      selectedTopicsCount < MIN_MEME_VIBE_SELECTIONS
    ) {
      checkMemeVibeSeedsRef.current = true;
      navigation.navigate('Preferences', {
        preference: PreferenceTypes.MEME_PREFERENCE,
        openPrefModal: true,
      });
    }
  }, [isSuccess, userAppConfig, selectedTopicsCount, navigation]);

  useEffect(() => {
    if (userAppConfig && !(userAppConfig?.memeVibeModalShown ?? false)) {
      navigation.navigate('Preferences', {
        preference: PreferenceTypes.MEME_PREFERENCE,
      });
    }
  }, [navigation, userAppConfig]);

  useEffect(() => {
    if (userDetails?.isResetOperationPending) {
      navigation.navigate('Delete', {
        screen: 'FreshStartLoader',
      });
    }
  }, [navigation, userDetails?.isResetOperationPending]);

  const checkWhitelistedRouting = useCallback(() => {
    if (locationPromptMeta && userRegion && userRegion.case !== 'IN_TG') {
      navigation.navigate('OtherTGLocations', {
        userRegion,
        locationPromptMeta,
      });
    }
  }, [locationPromptMeta, navigation, userRegion]);

  const openMailPromptSheet = useCallback(() => {
    if (
      userDetails &&
      userDetails?.emailNotificationMeta.altEmail.length <= 0
    ) {
      if (hasSignedUpViaEmail) {
        setMailPromptData({
          icon: '',
          label: 'Allow Notification',
        });
      } else {
        setMailPromptData({
          icon: 'google',
          label: 'Continue with google',
        });
      }
      mailPromptSheetRef.current?.present();
    }
  }, [hasSignedUpViaEmail, userDetails]);
  const closeNotificationIntervention = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.NotificationInterventionPrompt,
      eventName: 'Switched On',
    });
    notificationInterventionRef.current?.dismiss();
  }, []);

  const onNotificationDenial = useCallback(() => {
    setTimeout(() => {
      closeNotificationIntervention();
    }, 300);
    setTimeout(() => {
      openMailPromptSheet();
    }, 2000);
  }, [closeNotificationIntervention, openMailPromptSheet]);
  const onNotificationApproval = useCallback(() => {
    setTimeout(() => {
      closeNotificationIntervention();
    }, 300);
    setTimeout(() => {
      if (!hasSignedUpViaEmail) {
        if (
          userDetails &&
          userDetails?.emailNotificationMeta.altEmail.length <= 0
        ) {
          secureEmailSheetRef.current?.present();
        }
      }
    }, 2000);
  }, [closeNotificationIntervention, hasSignedUpViaEmail, userDetails]);

  useEffect(() => {
    checkWhitelistedRouting();
  }, [checkWhitelistedRouting]);

  // const authToken = useAuth((auth) => auth.token);
  // const updateFCMToken = useCallback(async () => {
  //   const status = await NotificationManager.requestPermission();
  //   if (!authToken) {
  //     return;
  //   }

  //   await NotificationManager.updatePreferencesOnServer({
  //     isNotificationEnabled: status === 'GRANTED' ? true : false,
  //     authToken,
  //   });
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.FcmRegisterRequest,
  //     eventName: 'notification register token refresh call',
  //     properties: {
  //       file: 'HomeScreen.tsx:306',
  //       payload: {
  //         authToken,
  //         isNotificationEnabled: status === 'GRANTED' ? true : false,
  //       },
  //     },
  //   });
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, []);

  // useEffect(() => {
  //   updateFCMToken();
  // }, [updateFCMToken]);

  useEffect(() => {
    const routes = navigation.getState().routes;
    if (
      routes[routes.length - 1].name === 'Home' &&
      routes[routes.length - 1].state?.index === 0
    ) {
      if (interventionData?.showChatIntervention) {
        setShowChatIntervention(true);
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showChatIntervention: false,
            };
          }
        );
      } else if (interventionData?.showEmailSecurityIntervention) {
        secureEmailSheetRef.current?.present();
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showEmailSecurityIntervention: false,
            };
          }
        );
      } else if (interventionData?.showEmailNotificationPrompt) {
        openMailPromptSheet();
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showEmailNotificationPrompt: false,
            };
          }
        );
      } else if (interventionData?.showMemeSwipesEditProfileIntervention) {
        setIsMemeSwipesEditModalOpen(true);
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showMemeSwipesEditProfileIntervention: false,
            };
          }
        );
      } else if (interventionData?.showEditProfileIntervention) {
        setEditProfileModal(true);
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showEditProfileIntervention: false,
            };
          }
        );
        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.EditProfileInterventionPrompt,
        //   eventName: 'Appeared',
        // });
      } else if (interventionData?.showNotificationIntervention) {
        notificationInterventionRef.current?.present();
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showNotificationIntervention: false,
            };
          }
        );
      } else if (interventionData?.showRatingReviewIntervention && isFocused) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.AppReview,
          eventName: 'Appeared',
        });
        ratingReviewRef.current?.present();
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showRatingReviewIntervention: false,
            };
          }
        );
      } else if (interventionData?.showRatingReferralPrompt) {
        setIsReferralModalVisible((prev) => ({
          ...prev,
          title: 'Get 3 FREE Supervibes',
          body: 'Refer your friends to get a Schmooze premium feature for free!',
          item_type: 'SUPERVIBE',
          showModal: true,
        }));
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showRatingReferralPrompt: false,
            };
          }
        );
      } else if (interventionData?.showPauseModeIntervention) {
        setShowPauseModal(true);
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showPauseModeIntervention: false,
            };
          }
        );
      } else if (
        interventionData?.verificationNudgePostMatchRec?.showIntervention
      ) {
        verifiedRef.current?.present();
        setVerifiedModalData({
          name: interventionData?.verificationNudgePostMatchRec.name ?? '',
          photoUrl:
            interventionData?.verificationNudgePostMatchRec.photoUrl ?? '',
        });
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              verificationNudgePostMatchRec: {
                showIntervention: false,
              },
            };
          }
        );
      }
    }
  }, [
    hasSignedUpViaEmail,
    client,
    interventionData,
    isFocused,
    openMailPromptSheet,
    navigation,
  ]);

  const onNotificationInterventionDismiss = useCallback(async () => {
    const status = await NotificationManager.getPermissionStatus();
    const isPermissionGranted = status === 'GRANTED';
    if (!isPermissionGranted) {
      openMailPromptSheet();
    }
  }, [openMailPromptSheet]);

  const updateNotificationTimeStamp = useCallback(async () => {
    const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());
    if (!data?.userAppConfig.notificationPromptShownAt) {
      await mutateAsync({ notificationPromptShownAt: new Date().getTime() });
    }
  }, [client, mutateAsync]);

  const updateProfileInterventionTimeStamp = useCallback(async () => {
    const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());
    if (!data?.userAppConfig.editProfileInterventionShownAt) {
      await mutateAsync({
        editProfileInterventionShownAt: new Date().getTime(),
      });
    }
  }, [client, mutateAsync]);

  const logProfileInterventionEvent = (type: string, action: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileInterventionPrompt,
      eventName: 'Update Profile Nudge Clicked',
      properties: {
        type,
        action,
      },
    });
  };
  const setupUserInfo = useCallback(async () => {
    try {
      console.log('--------------------------------');
      const details: Record<string, string> = {};
      const deviceKey = await getDeviceKey();
      details['gender'] = userData?.gender || '';
      details['city'] = userData?.city || '';
      details['datingIntentions'] = userData?.datingIntentions || '';
      details['email'] = userData?.emailNotificationMeta?.altEmail || '';
      details['name'] = userData?.firstName || '';
      details['userId'] = userData?.userId?.toString() || '';
      details['occupationalStatus'] = userData?.occupationalStatus || '';
      details['deviceToken'] = deviceKey.deviceKey || '';
      details['isNewUser'] = deviceKey.isNewUser.toString() || '';
      Purchases.setAttributes(details);
      const userId = details['userId'];
      const uuid = userData?.userUuid;
      const apiKey =
        Platform.OS === 'ios'
          ? REVENUECAT_API_KEY_IOS
          : REVENUECAT_API_KEY_ANDROID;
      const configuration: PurchasesConfiguration = {
        apiKey,
        appUserID: uuid || userId,
      };
      Purchases.configure(configuration);
      const customerInfo = await Purchases.getCustomerInfo();
      console.log(
        '--------------------------------',
        JSON.stringify(customerInfo)
      );
      if (__DEV__) {
        Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
      }
    } catch (error) {
      console.log('--------------------------------', error);
    }
  }, [userData]);
  useEffect(() => {
    if (userData) {
      setupUserInfo();
    }
  }, [setupUserInfo, userData]);
  return (
    <>
      <BottomSheetProvider>
        <ScreenFrame>
          {aiBotData?.isFeatureEnabled ?? false ? (
            <HomeScreenTabs.Navigator
              initialRouteName="MemeSwipe"
              sceneContainerStyle={styles.wrapper}
              screenOptions={tabBarOptions}
              tabBar={(props) => (
                <TabBar {...(props as unknown as TabBarProps)} />
              )}
            >
              {/* TODO: Add screen for other tabs */}
              <HomeScreenTabs.Screen
                component={MemeSwipeScreen}
                name="MemeSwipe"
              />
              <HomeScreenTabs.Screen
                component={SchmoozedYouMatchesScreen}
                name="SchmoozedYou"
              />

              <HomeScreenTabs.Screen
                component={AIBotFlow}
                name="AIBot"
                options={
                  {
                    // tabBarStyle: { display: 'none' },
                  }
                }
              />
              {insightsData && firstInsightGenerated ? (
                <HomeScreenTabs.Screen
                  component={MemePersonalityInsights}
                  name="Insights"
                />
              ) : null}
              <HomeScreenTabs.Screen
                component={ChatListScreen}
                name="ChatList"
              />
            </HomeScreenTabs.Navigator>
          ) : (
            <HomeScreenTabs.Navigator
              initialRouteName="MemeSwipe"
              sceneContainerStyle={styles.wrapper}
              screenOptions={tabBarOptions}
              tabBar={(props) => (
                <TabBar {...(props as unknown as TabBarProps)} />
              )}
            >
              {/* TODO: Add screen for other tabs */}
              <HomeScreenTabs.Screen
                component={MemeSwipeScreen}
                name="MemeSwipe"
              />
              <HomeScreenTabs.Screen
                component={SchmoozedYouMatchesScreen}
                name="SchmoozedYou"
              />
              {insightsData && firstInsightGenerated ? (
                <HomeScreenTabs.Screen
                  component={MemePersonalityInsights}
                  name="Insights"
                />
              ) : null}
              <HomeScreenTabs.Screen
                component={ChatListScreen}
                name="ChatList"
              />
            </HomeScreenTabs.Navigator>
          )}
        </ScreenFrame>
        <BottomSheet
          ref={notificationInterventionRef}
          onDismiss={onNotificationInterventionDismiss}
        >
          <NotificationIntervention
            onPermissionGranted={onNotificationApproval}
            onPermissionSkip={onNotificationDenial}
          />
        </BottomSheet>

        <Modal
          transparent
          animationType="fade"
          visible={showChatIntervention ? isFocused : false}
        >
          <ChatInterventionContent
            closeModal={() => {
              setShowChatIntervention(false);
            }}
            routeToChatroom={(chatroom) => {
              setShowChatIntervention(false);
              navigation.navigate('ChatMessages', {
                screen: 'NonCSChatMessagesList',
                params: {
                  chatRoomId: chatroom,
                },
              });
            }}
          />
        </Modal>
        <Modal
          transparent
          animationType="fade"
          visible={editProfileModal ? isFocused : false}
        >
          <EditProfileIntervention
            onClickEdit={() => {
              setEditProfileModal(false);
              logProfileInterventionEvent('first_profile_rec', 'click');
              navigation.navigate('UserProfile', {
                screen: 'UserProfileEdit',
                params: { incognitoStatus: false },
              });
            }}
            onClose={() => {
              updateProfileInterventionTimeStamp();
              logProfileInterventionEvent('first_profile_rec', 'cross');
              setEditProfileModal(false);
            }}
          />
        </Modal>
        <Modal
          transparent
          animationType="fade"
          visible={isMemeSwipesEditModalOpen ? isFocused : false}
        >
          <UpdateProfileIntervention
            onClickEdit={() => {
              setIsMemeSwipesEditModalOpen(false);
              logProfileInterventionEvent('100_meme_swipe', 'click');
              navigation.navigate('UserProfile', {
                screen: 'UserProfileEdit',
                params: { incognitoStatus: false },
              });
            }}
            onClose={() => {
              setIsMemeSwipesEditModalOpen(false);
              logProfileInterventionEvent('100_meme_swipe', 'cross');
            }}
          />
        </Modal>
        <Modal transparent visible={isReferralModalVisible.showModal}>
          <ReferredModal
            body1={isReferralModalVisible.body}
            title={isReferralModalVisible.title}
            onClose={() =>
              setIsReferralModalVisible((prev) => ({
                ...prev,
                showModal: false,
              }))
            }
          />
        </Modal>
        <BottomSheet ref={ratingReviewRef}>
          <RatingReviewInterventionContent
            onDismiss={onDismissRatingReview}
            onSelectedOther={onSelectOtherReasonRatingModal}
          />
        </BottomSheet>
        <BottomSheet ref={textReviewRef}>
          <RatingReviewAnswerContent
            reason={reason}
            onPressBack={onPressBack}
          />
        </BottomSheet>
        {/* Email security bottom sheets start */}

        <BottomSheet
          ref={secureEmailSheetRef}
          onDismiss={() => {
            updateNotificationTimeStamp();
          }}
        >
          <SecureEmailSheet
            onSuccess={() => {
              setTimeout(() => {
                secureEmailSheetRef.current?.dismiss();
              }, 200);
              setTimeout(() => {
                setSuccessEmailText({
                  header: 'Your account is secured',
                  body: 'You can now use your gmail address for account recovery.',
                });
                successSheetRef.current?.present();
              }, 1000);
            }}
          />
        </BottomSheet>
        <BottomSheet
          ref={mailPromptSheetRef}
          onDismiss={() => {
            updateNotificationTimeStamp();
          }}
        >
          <MailNotificationPromptSheet
            mailPromptData={mailPromptData}
            onSuccess={() => {
              setTimeout(() => {
                mailPromptSheetRef.current?.dismiss();
              }, 200);
              setTimeout(() => {
                // Match & chat notifications will be sent on email
                setSuccessEmailText({
                  header: 'Match & chat notifications will be sent on email',
                  body: '',
                });
                successSheetRef.current?.present();
              }, 1000);
            }}
          />
        </BottomSheet>
        <BottomSheet ref={successSheetRef}>
          <EmailSuccessSheet
            successEmailText={successEmailText}
            onSuccess={() => successSheetRef.current?.dismiss()}
          />
        </BottomSheet>

        {/* Email security bottom sheets end */}
      </BottomSheetProvider>
      <Modal transparent animationType="fade" visible={showPauseModal}>
        <PauseModeModal
          onDismiss={() => {
            setShowPauseModal(false);
          }}
        />
      </Modal>
      <BottomModal ref={verifiedRef}>
        <VerifiedFilterModal
          name={verifiedModalData.name}
          photoUrl={verifiedModalData.photoUrl}
          onClose={() => verifiedRef.current?.dismiss()}
        />
      </BottomModal>
    </>
  );
};

export default HomeScreen;
