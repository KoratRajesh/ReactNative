import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import firestore from '@react-native-firebase/firestore';
import Toast from 'react-native-toast-message';
import { initialize, setCustomUserId } from 'react-native-clarity';
import messaging from '@react-native-firebase/messaging';
import {
  finishTransaction,
  getPendingPurchasesIOS,
  getAvailablePurchases,
  initConnection,
  endConnection,
} from 'react-native-iap';

import { BottomSheetRef } from '@components';
import * as RNUxcam from 'react-native-ux-cam';
import InstallerPackageName from 'react-native-installer-package-name';
import { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import AnimatedLottieView from 'lottie-react-native';

import {
  AllChatsScreen,
  ArchivedChatsScreen,
  ChatMatchGuideScreen,
  ChatMessagesScreen,
  ComplimentScreen,
  DeleteScreen,
  FAQScreen,
  HomeScreen,
  InviteFlowScreen,
  LocationBlockerScreen,
  MatchProfileScreen,
  MatchSuccessScreen,
  MatchSuggestionScreen,
  MemePreferencesScreen,
  MyMemesPreviewScreen,
  OtherTGLocationsScreen,
  PersonalSettingsScreen,
  ProfileVerificationScreen,
  ReactToMatchScreen,
  RelateScreen,
  SchmoozeGuideScreen,
  SettingsScreen,
  SharedScreen,
  UGCScreen,
  UserProfileScreen,
} from './screens';

import { ToastProvider, useDatabase, useQueryClient } from '@providers';

import { BottomSheet, BottomSheetProvider } from '@components';
import navigatorOptions from '../navigatorOptions';
import { InterventionHandler } from './handlers';

import type {
  ItemType,
  PaymentSuccessModalData,
  PostOnboardingFlowNavigationProp,
  PostOnboardingFlowStackParamList,
} from './types';
import {
  InterventionQueryData,
  useAuth,
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  useNotificationReadMutation,
  useOnboardingStatus,
  usePendingMatches,
  useSchmoozedYouMatches,
  useUserDetailsQuery,
  useVerifyPendingAndroidPurchasesMutation,
  useVerifyPendingPurchasesMutation,
  useForceUpdateQuery,
} from '@hooks';
import { AnalyticsManager, ContactsManager, EventEnum } from '@managers';
import Monetization from './screens/Monetization';

import {
  checkInstalledApps,
  NotificationHandler,
  QueryKeyGenerator,
} from '@utils';
import { useNavigation } from '@react-navigation/native';
import { InitData, UserProfile } from '@types';

import NetInfo from '@react-native-community/netinfo';
import { PaymentInvoiceModal, SchmoozedYouIntroduction } from './components';
import { updateSchmoozedYouMatches } from './utils';
import { PaymentErrorModal } from './screens/Monetization/screens/Pricing/components';

import {
  EditArtistPreferencesScreen,
  EditWatchlistPreferencesScreen,
} from './screens/UserProfile/screens';
import {
  keychainStorage,
  MetaInfoStorageKeys,
  primitiveStorage,
  StorageKeys,
} from '@storage';
import { AlbumPickerScreen, MediaPicker } from '../Common';
import { ForceUpdateIntervention } from './interventions';
import { setUserIdentifier } from 'react-native-embrace';

const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();

const notShowSuccessToast = [
  'SchmoozedYouMatches',
  'ReactToMatch',
  'MatchSuccess',
  'RelateMeme',
];

const notShowAnyModal = ['MatchSuggestion'];

const PostOnboardingFlow = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isWhitelistedUser } = useOnboardingStatus();
  const { mutateAsync } = useVerifyPendingPurchasesMutation({});
  const { updateMatchesData } = updateSchmoozedYouMatches({ authToken });
  const database = useDatabase();
  const { mutate: androidPendingMutate } =
    useVerifyPendingAndroidPurchasesMutation({});

  const navigation = useNavigation<PostOnboardingFlowNavigationProp>();

  const schmoozedYouToastCountRef = useRef(0);
  const showMatchToastRef = useRef(false);
  const errorModalRef = useRef<AnimatedLottieView>(null);

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
    notifyOnChangeProps: ['data'],
  });

  const client = useQueryClient();

  const { mutate: initMutate } = useInitDataMutation();

  const { data: pendingMatchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
  });
  const { data: schmoozedYouList } = useSchmoozedYouMatches();
  const schmoozedYouMatchList = useMemo(() => {
    if (!schmoozedYouList) return null;
    return schmoozedYouList.pages.flatMap((page) => page.schmoozedYouMatches);
  }, [schmoozedYouList]);

  const navigationCheckedforSchmoozedYou = useRef<boolean>(false);
  const showPaymentModalFromBackground = useRef<boolean>(false);
  const { refetch, data: user } = useUserDetailsQuery();

  // const [isInternetReachable, setIsInternetReachable] = useState(true);
  const [paymentSuccessData, setPaymentSuccessData] =
    useState<PaymentSuccessModalData>({
      title: '',
      showModal: false,
      item_type: '',
      body: '',
    });
  const [paymentErrorData, setPaymentErrorData] = useState<{
    title: string;
    showModal: boolean;
    item_type: ItemType;
    body: string;
  }>({
    title: '',
    showModal: false,
    item_type: '',
    body: '',
  });

  const [showSchmoozedYouIntroduction, setShowSchmoozedYouIntroduction] =
    useState(false);

  const { mutate: notificationMutate } = useNotificationReadMutation();

  const { refetch: refetchAvailableItems } = useFetchAvailableItems();

  useEffect(() => {
    if (user?.allowUxCamRecording) {
      AnalyticsManager.startRecording();
    } else if (user?.allowClarityRecording) {
      initialize('j7sxqxevi0');
    }
    primitiveStorage.set(StorageKeys.IsOnboardingComplete, true);
  }, [user?.allowClarityRecording, user?.allowUxCamRecording]);

  useEffect(() => {
    if (user?.userId ?? 0 > 0) {
      RNUxcam.default.setUserIdentity((user?.userId ?? 0).toString());

      setUserIdentifier((user?.userId ?? 0).toString());
      AnalyticsManager.setInviteLink(user?.userId ?? 0);

      setCustomUserId((user?.userId ?? -1).toString());
    }
  }, [user?.firstName, user?.userId]);

  useEffect(() => {
    checkInstalledApps();
    InstallerPackageName.getInstallerPackageName(async (response) => {
      if (Platform.OS === 'android') {
        const hasChecked = await keychainStorage.getItemAsync(
          'checkedInstalledPlatform'
        );
        if (!hasChecked) {
          keychainStorage.setItemAsync('checkedInstalledPlatform', 'true');
          AnalyticsManager.logEvent({
            eventType: EventEnum.AppInfo,
            eventName: 'Installer App',
            properties: {
              name: response,
            },
          });
        }
      }
    });
    ContactsManager.syncContactsIfChanged(authToken ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config]);

  const onPressToastViewProfile = useCallback(() => {
    Toast.hide();
    navigation.navigate('Home', {
      screen: 'SchmoozedYouMatches',
    });
  }, [navigation]);

  const checkForSchmoozedYouMatches = useCallback(() => {
    if (schmoozedYouMatchList) {
      if (!navigationCheckedforSchmoozedYou.current) {
        navigationCheckedforSchmoozedYou.current = true;
        if (schmoozedYouMatchList.length > 0) {
          Toast.hide();
          navigation.navigate('Home', {
            screen: 'SchmoozedYouMatches',
          });
          AnalyticsManager.logEvent({
            eventType: EventEnum.SchmoozedYouAutoOpen,
            eventName: 'appeared',
          });
        }
      } else if (schmoozedYouMatchList.length > 0) {
        if (
          config &&
          !config.schmoozedYouIntroductionShown &&
          config.showSchmoozedYouIntervention
        ) {
          if (navigation.getState()) {
            const routes = navigation.getState().routes;
            if (
              routes[routes.length - 1].name === 'Home' &&
              routes[routes.length - 1].state?.index != 1
            ) {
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
                      showSchmoozedYouIntervention: false,
                    },
                  };
                }
              );
              AnalyticsManager.logEvent({
                eventType: EventEnum.SchmoozedYouTooltip,
                eventName: 'appeared',
              });
              const routes = navigation.getState()
                ? navigation.getState().routes
                : [];
              const route = routes[routes.length - 1];
              if (!notShowAnyModal.includes(route.name)) {
                setShowSchmoozedYouIntroduction(true);
                initMutate({
                  schmoozedYouIntroductionShown: true,
                });
                return;
              }
            }
          }
          return;
        } else if (
          config &&
          pendingMatchList &&
          schmoozedYouToastCountRef.current < 2 &&
          pendingMatchList.length == 0 &&
          showMatchToastRef.current
        ) {
          showMatchToastRef.current = false;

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
                  showSchmoozedYouIntervention: false,
                },
              };
            }
          );
          const routes = navigation.getState()
            ? navigation.getState().routes
            : [];
          if (!routes || routes.length == 0) return;
          schmoozedYouToastCountRef.current += 1;
          const route = routes[routes.length - 1];
          if (
            !(route.name === 'Home' && route.state?.index == 1) &&
            !notShowSuccessToast.includes(route.name)
          ) {
            AnalyticsManager.logEvent({
              eventType: EventEnum.SchmoozedYouSnackbar,
              eventName: 'appeared',
            });
            console.log('schmoozedYouToastCountRef');
            Toast.show({
              props: {
                profilePicUrl:
                  schmoozedYouMatchList[0].matchSuggestion.otherUserProfile
                    .userMedia[0].photoUrl,
                name: schmoozedYouMatchList[0].matchSuggestion.otherUserProfile
                  .firstName,
                onPressView: () => {
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.SchmoozedYouSnackbar,
                    eventName: 'clicked view profile',
                  });
                  onPressToastViewProfile();
                },
              },
              type: 'schmoozedYouToast',
              autoHide: false,
              topOffset: 60,
            });
          }

          return;
        } else {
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
                  showSchmoozedYouIntervention: false,
                },
              };
            }
          );
        }
      }
    }
  }, [
    client,
    config,
    initMutate,
    navigation,
    onPressToastViewProfile,
    pendingMatchList,
    schmoozedYouMatchList,
  ]);

  useEffect(() => {
    NetInfo.addEventListener((event) => {
      const isInternetReachable = event.isInternetReachable;
      if (isInternetReachable === null || isInternetReachable) {
        Toast.hide();
      } else {
        Toast.show({
          type: 'customToast',
          autoHide: false,
          props: {
            imageSource: require('@images/common/no-internet.webp'),
          },
          text1: 'Please check your internet connection and try again',
        });
      }
    });
  }, []);

  useEffect(() => {
    checkForSchmoozedYouMatches();
  }, [checkForSchmoozedYouMatches]);

  useAuth();

  const handlePendingPurchases = useCallback(async () => {
    if (Platform.OS === 'ios') {
      getPendingPurchasesIOS().then(async (purchases) => {
        if (purchases.length === 0) {
          return;
        }
        const transactionsList: {
          product_id: string;
          transaction_date: number;
          transaction_id: string | undefined;
        }[] = [];
        purchases.forEach(async (purchase) => {
          const transactionDetails = {
            product_id: purchase.productId,
            transaction_date: purchase.transactionDate,
            transaction_id: purchase.transactionId,
          };
          transactionsList.push(transactionDetails);
        });
        try {
          await mutateAsync({
            payload: {
              transaction_details: transactionsList,
            },
          });
        } catch (error) {
          console.error('appStoreMutation Error:', error);
        }
        purchases.forEach(async (purchase) => {
          try {
            await finishTransaction({
              purchase,
            });
          } catch (error) {
            console.log('finishTransaction Error:', error);
          }
        });
      });
    } else {
      const purchases = await getAvailablePurchases();
      const pendingPurchases = purchases.filter(
        (purchase) => !purchase.isAcknowledgedAndroid
      );
      if (pendingPurchases.length === 0) return;

      const pendingPurchasePayload = pendingPurchases.map((purchase) => {
        return {
          product_sku_id: purchase.productId,
          order_id: purchase.transactionId ?? '',
          purchase_token: purchase.purchaseToken ?? '',
          purchase_time: purchase.transactionDate,
        };
      });
      androidPendingMutate({
        pending_purchases: pendingPurchasePayload,
      });
    }
  }, [androidPendingMutate, mutateAsync]);

  useEffect(() => {
    initConnection().then(() => handlePendingPurchases());
    return () => {
      endConnection();
    };
  }, [handlePendingPurchases]);

  useEffect(() => {
    const yayPressed = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.YayPressedRecently
    );

    if (config?.appKilledAfterYay && yayPressed) {
      setTimeout(() => {
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showRatingReferralPrompt: true,
            };
          }
        );
      }, 20 * 1000);
      client.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
        return {
          ...data,
          userAppConfig: {
            ...data.userAppConfig,
            appKilledAfterYay: false,
          },
        };
      });

      // Clear relevant storage keys
      primitiveStorage.delete(MetaInfoStorageKeys.YayPressedRecently);
      primitiveStorage.delete(MetaInfoStorageKeys.YayPressTime);
      primitiveStorage.delete(MetaInfoStorageKeys.YayBackgroundTimestamp);
    }
  }, [client, config?.appKilledAfterYay]);
  const { data: forceUpdate } = useForceUpdateQuery();

  const forceUpdateRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    if (forceUpdate && forceUpdate.show) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ForceUpdate,
        eventName: 'Appeared',
      });
      client.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
        return { playVideo: false, isMuted: true };
      });
      forceUpdateRef.current?.present();
    }
  }, [forceUpdate, client]);
  useEffect(() => {
    NotificationHandler({
      onMessage: (message) => {
        handleOnMessage(message);
      },
      onNotificationOpenedApp: (message) => {
        handleOnNotificationOpenedApp(message);
      },
      getInitialNotification: (message) => {
        handleGetInitialNotification(message);
      },
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  messaging().setBackgroundMessageHandler(
    async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
      if (!remoteMessage.data) return;
      if (remoteMessage.data['type']) {
        if (remoteMessage.data['type'] === 'database-reset-messages')
          resetMessagesDB();
      }
    }
  );
  AnalyticsManager.registerWebEngageNotificationOnClickCallback({
    onClick(data) {
      console.log(data);
    },
  });

  const camalize = function camalize(str) {
    return str
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
  };
  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${user?.userId ?? 0}`);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const data = doc.data();
      if (!data || !user) return;

      for (const keyVal in data) {
        const dataValue = data[keyVal];
        const keyName = camalize(keyVal);

        if (
          keyName in user &&
          dataValue != user[camalize(keyVal)] &&
          typeof dataValue === typeof user[camalize(keyVal)]
        ) {
          client.setQueryData(
            QueryKeyGenerator.SelfUser(),
            (prev: UserProfile) => {
              return {
                ...prev,
                [keyName]: dataValue,
              };
            }
          );
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [client, user]);

  const handlePurchaseItemsRefetch = useCallback(
    async (message: FirebaseMessagingTypes.RemoteMessage) => {
      if (message.data) {
        if (message.data['purchase_modal_type'] == 'SUCCESS') {
          setPaymentSuccessData({
            item_type: message.data['item_type'] as ItemType,
            title: message.data['title'],
            showModal: JSON.parse(message.data['show_purchase_modal']),
            body: message.data['body'],
          });
          refetchAvailableItems();
        } else if (
          message.data['purchase_modal_type'] == 'ERROR' ||
          message.data['purchase_modal_type'] == 'CANCELLED'
        ) {
          setPaymentErrorData({
            title: message.data['title'],
            showModal: JSON.parse(message.data['show_purchase_modal']),
            body: message.data['body'],
            item_type: message.data['item_type'] as ItemType,
          });
        }
      }
    },
    [refetchAvailableItems]
  );
  const resetMessagesDB = useCallback(async () => {
    const collection = database.get('messages');
    await database.write(async () => {
      const allRecords = await collection.query().fetch();

      const deleted = allRecords.map((message) =>
        message.prepareDestroyPermanently()
      );
      database.batch(deleted);
    });
  }, [database]);

  const onErrorModalClose = (groupType) => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: {
        initialCard: groupType,
      },
    });
    setPaymentErrorData({ ...paymentErrorData, showModal: false });
  };

  const handleSupportChatRouting = () => {
    navigation.navigate('ChatMessages', {
      screen: 'CSChatMessagesList',
    });
  };

  const handleChatRouting = (data, checkForOpenChatroom) => {
    const chatRoomId = data['chatroomId'];

    if (checkForOpenChatroom) {
      const state = navigation.getState();
      if (!state) {
        return;
      }
      const { name, params } = state.routes[state.routes.length - 1] as any;

      if (
        name === 'ChatMessages' &&
        params.screen === 'NonCSChatMessagesList'
      ) {
        if (params.params.chatRoomId === chatRoomId) return;
      }
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId,
          lastMessage: null,
        },
      });
    } else {
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId,
          lastMessage: null,
        },
      });
    }
  };
  const handleOnMessage = useCallback(
    async (message: FirebaseMessagingTypes.RemoteMessage) => {
      if (!message.data) return;
      if (message.data['campaign_code']) {
        notificationMutate({
          campaignCode: message.data['campaign_code'],
          instanceCode: message.data['instance_code'],
          openBy: 'foreground',
        });
      }
      if (message.data && message.data['check_whitelist_status']) {
        await refetch();
        const data = client.getQueryData<UserProfile>(
          QueryKeyGenerator.SelfUser()
        );

        if (
          data?.isWhitelistedUser === null ||
          data?.isWhitelistedUser === undefined
        ) {
          return;
        }
        if (!(data?.isWhitelistedUser ?? true)) {
          navigation.reset({
            index: 0,
            routes: [
              {
                name: 'Invite',
              },
            ],
          });
        } else {
          if (!isWhitelistedUser) {
            navigation.reset({
              index: 0,
              routes: [
                {
                  name: 'Home',
                },
              ],
            });
          }
        }
      }
      if (message.data && message.data['is_profile_verification_complete']) {
        refetch();
      }
      if (message.data['is_intervention']) {
        switch (message.data['intervention_type']) {
          case 'CHAT':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showChatIntervention: true,
                };
              }
            );
            break;
          case 'NOTIFICATION':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showNotificationIntervention: true,
                };
              }
            );
            break;
          case 'PROFILE_EDIT':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showEditProfileIntervention: true,
                };
              }
            );
            break;
          case 'RATING':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showRatingReviewIntervention: true,
                };
              }
            );
        }
      } else if (message.data['type']) {
        const type = message.data['type'];
        switch (type) {
          case 'purchased-items-refetch':
            handlePurchaseItemsRefetch(message);
            break;
          case 'schmoozed-you-match':
            showMatchToastRef.current = true;
            await updateMatchesData();
            break;
          case 'database-reset-messages':
            resetMessagesDB();
            break;
        }
      }
    },
    [
      client,
      handlePurchaseItemsRefetch,
      isWhitelistedUser,
      navigation,
      notificationMutate,
      refetch,
      resetMessagesDB,
      updateMatchesData,
    ]
  );

  const handleGetInitialNotification = async (
    message: FirebaseMessagingTypes.RemoteMessage
  ) => {
    if (!message.data) return;
    if (message.data['campaign_code']) {
      notificationMutate({
        campaignCode: message.data['campaign_code'],
        instanceCode: message.data['instance_code'],
        openBy: 'appClosed',
      });
    }
    if (message.data['type']) {
      const type = message.data['type'];

      switch (type) {
        case 'chat':
          handleChatRouting(message.data, false);
          break;
        case 'purchased-items-refetch':
          if (showPaymentModalFromBackground.current) {
            handlePurchaseItemsRefetch(message);
            showPaymentModalFromBackground.current = false;
          }
          break;
        case 'supportChat':
          handleSupportChatRouting();
      }
    }
  };

  const handleOnNotificationOpenedApp = async (
    message: FirebaseMessagingTypes.RemoteMessage
  ) => {
    if (!message.data) return;
    if (message.data['campaign_code']) {
      notificationMutate({
        campaignCode: message.data['campaign_code'] ?? '',
        instanceCode: message.data['instance_code'] ?? '',
        openBy: 'appBackground',
      });
    }
    if (message.data && message.data['is_profile_verification_complete']) {
      refetch();
    } else if (message.data['type']) {
      const type = message.data['type'];
      switch (type) {
        case 'schmoozed-you-match':
          showMatchToastRef.current = true;
          await updateMatchesData();
          navigationCheckedforSchmoozedYou.current = false;
          checkForSchmoozedYouMatches();
          break;
        case 'purchased-items-refetch':
          handlePurchaseItemsRefetch(message);
          break;
        case 'chat':
          handleChatRouting(message.data, true);
          break;
        case 'supportChat':
          handleSupportChatRouting();
      }
    }
  };

  // post onboarding init

  return (
    <BottomSheetProvider>
      <ToastProvider toastComponent={Toast}>
        <PostOnboardingFlowStack.Navigator
          initialRouteName={'Home'}
          screenOptions={navigatorOptions}
        >
          <PostOnboardingFlowStack.Screen
            component={AllChatsScreen}
            name="AllChats"
          />
          <PostOnboardingFlowStack.Screen
            component={ArchivedChatsScreen}
            name="ArchivedChats"
          />
          <PostOnboardingFlowStack.Screen
            component={ChatMessagesScreen}
            name="ChatMessages"
          />
          <PostOnboardingFlowStack.Screen
            component={EditWatchlistPreferencesScreen}
            name="EditWatchlistPreferences"
          />

          <PostOnboardingFlowStack.Screen component={FAQScreen} name="FAQ" />

          <PostOnboardingFlowStack.Screen
            component={EditArtistPreferencesScreen}
            name="EditArtistPreferences"
          />
          <PostOnboardingFlowStack.Screen component={HomeScreen} name="Home" />
          <PostOnboardingFlowStack.Screen
            component={Monetization}
            name="Monetization"
            options={{ animation: 'slide_from_bottom' }}
          />
          <PostOnboardingFlowStack.Screen
            component={MatchProfileScreen}
            name="MatchProfile"
          />
          <PostOnboardingFlowStack.Screen
            component={RelateScreen}
            name="RelateMeme"
            options={{
              animation: 'slide_from_bottom',
              animationDuration: 300,
              presentation: 'transparentModal',
            }}
          />
          <PostOnboardingFlowStack.Screen
            component={ReactToMatchScreen}
            name="ReactToMatch"
          />
          <PostOnboardingFlowStack.Screen
            component={MatchSuccessScreen}
            name="MatchSuccess"
          />
          <PostOnboardingFlowStack.Screen
            component={ChatMatchGuideScreen}
            name="ChatMatchGuide"
          />

          <PostOnboardingFlowStack.Screen
            component={MyMemesPreviewScreen}
            name="MyMemesPreview"
            options={{
              animation: 'fade_from_bottom',
              animationDuration: 100,
              gestureDirection: 'vertical',
            }}
          />

          <PostOnboardingFlowStack.Screen
            component={MatchSuggestionScreen}
            name="MatchSuggestion"
            options={{
              animation: 'slide_from_bottom',
              // presentation: 'fullScreenModal',
              animationDuration: 300,
              gestureEnabled: false,
            }}
          />
          <PostOnboardingFlowStack.Screen
            component={MemePreferencesScreen}
            name="MemePreferences"
            options={{
              animation: 'slide_from_bottom',
              animationDuration: 300,
              gestureEnabled: Platform.OS == 'android',
            }}
          />
          <PostOnboardingFlowStack.Screen
            component={SettingsScreen}
            name="Settings"
          />
          <PostOnboardingFlowStack.Screen
            component={PersonalSettingsScreen}
            name="PersonalSettings"
          />
          <PostOnboardingFlowStack.Screen
            component={UserProfileScreen}
            name="UserProfile"
          />
          <PostOnboardingFlowStack.Screen
            component={InviteFlowScreen}
            name="Invite"
          />
          <PostOnboardingFlowStack.Screen
            component={ComplimentScreen}
            name="Compliment"
            options={{
              animation: 'slide_from_bottom',
              animationDuration: 300,
              gestureEnabled: false,
            }}
          />
          <PostOnboardingFlowStack.Screen
            component={SchmoozeGuideScreen}
            name="SchmoozeGuide"
          />
          <PostOnboardingFlowStack.Screen
            component={OtherTGLocationsScreen}
            name="OtherTGLocations"
          />
          <PostOnboardingFlowStack.Screen
            component={LocationBlockerScreen}
            name="LocationBlocker"
            options={{
              gestureEnabled: false,
            }}
          />
          <PostOnboardingFlowStack.Screen
            component={ProfileVerificationScreen}
            name="ProfileVerification"
            options={{
              animation: 'slide_from_bottom',
            }}
          />
          <PostOnboardingFlowStack.Screen
            component={SharedScreen}
            name="Shared"
            options={{
              animation: 'fade_from_bottom',
              gestureDirection: 'vertical',
              presentation: 'card',
            }}
          />
          <PostOnboardingFlowStack.Screen
            component={MediaPicker}
            name="MediaPicker"
          />
          <PostOnboardingFlowStack.Screen
            component={AlbumPickerScreen}
            name="AlbumPicker"
          />
          <PostOnboardingFlowStack.Screen
            component={UGCScreen}
            name="UGC"
            options={{ gestureEnabled: false }}
          />
          <PostOnboardingFlowStack.Screen
            component={DeleteScreen}
            name="Delete"
          />
        </PostOnboardingFlowStack.Navigator>
      </ToastProvider>
      <InterventionHandler setPaymentSuccessData={setPaymentSuccessData} />

      <Modal
        transparent
        animationType="fade"
        visible={paymentSuccessData.showModal}
      >
        <PaymentInvoiceModal
          body={paymentSuccessData.body}
          body2={paymentSuccessData.body2}
          title={paymentSuccessData.title}
          type={paymentSuccessData.item_type}
          onClose={() =>
            setPaymentSuccessData({ ...paymentSuccessData, showModal: false })
          }
        />
      </Modal>
      <PaymentErrorModal
        ref={errorModalRef}
        errorMessage={paymentErrorData.body}
        isModalVisible={paymentErrorData.showModal}
        label="Retry"
        onClose={() => onErrorModalClose(paymentErrorData.item_type)}
        onShow={() => errorModalRef.current?.play()}
      />
      {/* <Modal transparent visible={!isInternetReachable}>
        <NoInternetBlocker />
      </Modal> */}
      <Modal
        transparent
        animationType="fade"
        visible={showSchmoozedYouIntroduction}
      >
        <SchmoozedYouIntroduction
          onClose={() => setShowSchmoozedYouIntroduction(false)}
          onPressSchmoozeTab={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.SchmoozedYouTooltip,
              eventName: 'Tapped on Heart',
            });
            setShowSchmoozedYouIntroduction(false);
            Toast.hide();
            navigation.navigate('Home', {
              screen: 'SchmoozedYouMatches',
            });
          }}
        />
      </Modal>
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
    </BottomSheetProvider>
  );
};

export default PostOnboardingFlow;
