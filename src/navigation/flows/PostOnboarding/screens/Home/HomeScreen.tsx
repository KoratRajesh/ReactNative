import {
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

/**
 * TODO: Move the screen components from `screens` directory to `tabs` and rename every
 * screen from XXScreen to XXTabScreen.
 */
import {
  ChatListScreen,
  MemeSwipeScreen,
  SchmoozedYouMatchesScreen,
} from './screens';

import { TabBar, TabBarProps } from './components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
} from '@components';

import {
  InterventionQueryData,
  useAuth,
  useChatListQuery,
  useInterventionDataQuery,
  usePendingMatches,
  useUserDetailsQuery,
} from '@hooks';

import styles from './styles';

import type {
  HomeScreenTabParamList,
  MatchSuggestionListenerProps,
  Props,
} from './types';
import { useIsFocused } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChatInterventionContent,
  EditProfileIntervention,
  NotificationIntervention,
  RatingReviewAnswerContent,
  RatingReviewInterventionContent,
} from '../../interventions';
import { Modal } from 'react-native';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import messaging from '@react-native-firebase/messaging';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { useLocation } from '@navigation/flows/Blockers/hooks';
import { ForceVerificationModal, ReferredModal } from '../../components';
import { PauseModeModal } from '@navigation/flows/Common';

const HomeScreenTabs = createBottomTabNavigator<HomeScreenTabParamList>();

const tabBarOptions: BottomTabNavigationOptions = {
  headerShown: false,
  freezeOnBlur: true,
};

const HomeScreen = ({ navigation }: Props) => {
  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });
  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });

  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  const showMatchSuggestionModal = () => {
    navigation.navigate('MatchSuggestion');
  };

  const [showPauseModal, setShowPauseModal] = useState(false);

  const isFocused = useIsFocused();

  const notificationInterventionRef = useRef<BottomSheetRef>(null);
  const { data: resetOperationPending } = useUserDetailsQuery({
    select: (data) => data.isResetOperationPending,
  });

  const { data: user } = useUserDetailsQuery();

  useEffect(() => {
    if (user?.shouldForceVerify) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.CatfishForceVerifyPrompt,
        eventName: 'Appeared',
      });
    }
  }, [user?.shouldForceVerify]);
  const ratingReviewRef = useRef<BottomSheetRef>(null);

  const textReviewRef = useRef<BottomSheetRef>(null);

  const [reason, setReason] = useState('');

  const [showChatIntervention, setShowChatIntervention] = useState(false);

  const [editProfileModal, setEditProfileModal] = useState(false);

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

  const { userRegion } = useLocation();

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

  useEffect(() => {
    if (resetOperationPending) {
      navigation.navigate('Delete', {
        screen: 'FreshStartLoader',
      });
    }
  }, [navigation, resetOperationPending]);

  const checkWhitelistedRouting = useCallback(() => {
    if (userRegion) {
      if (userRegion.case == 'TG_TO_NON_TG' || userRegion.case == 'TG_TO_TG') {
        navigation.navigate('OtherTGLocations', { userRegion });
      } else {
        if (userRegion.case === 'NOT_IN_TG') {
          navigation.navigate('LocationBlocker');
        }
      }
    }
  }, [navigation, userRegion]);

  useEffect(() => {
    checkWhitelistedRouting();
  }, [checkWhitelistedRouting]);
  //Add this within the App component
  const authToken = useAuth((auth) => auth.token);
  const updateFCMToken = useCallback(async () => {
    const status = await NotificationManager.requestPermission();
    if (!authToken) {
      return;
    }

    await NotificationManager.updatePreferencesOnServer({
      isNotificationEnabled: status === 'GRANTED' ? true : false,
      authToken,
    });
  }, [authToken]);

  useEffect(() => {
    updateFCMToken();
  }, [updateFCMToken]);

  useEffect(() => {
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
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfileInterventionPrompt,
        eventName: 'Appeared',
      });
    } else if (interventionData?.showNotificationIntervention) {
      messaging()
        .hasPermission()
        .then((status) => {
          if (status === messaging.AuthorizationStatus.DENIED) {
            AnalyticsManager.logEvent({
              eventType: EventEnum.NotificationInterventionPrompt,
              eventName: 'Appeared',
            });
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
          }
        });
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
    }
  }, [client, interventionData, isFocused]);

  return (
    <>
      <BottomSheetProvider>
        <ScreenFrame>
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
              name="SchmoozedYouMatches"
            />
            <HomeScreenTabs.Screen component={ChatListScreen} name="ChatList" />
          </HomeScreenTabs.Navigator>
        </ScreenFrame>
        <BottomSheet ref={notificationInterventionRef}>
          <NotificationIntervention
            closeSheet={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.NotificationInterventionPrompt,
                eventName: 'Switched On',
              });
              notificationInterventionRef.current?.dismiss();
            }}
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
              AnalyticsManager.logEvent({
                eventType: EventEnum.EditProfileInterventionPrompt,
                eventName: 'Edit Profile',
              });
              navigation.navigate('UserProfile', {
                screen: 'UserProfileEdit',
                params: { incognitoStatus: false },
              });
            }}
            onClose={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.EditProfileInterventionPrompt,
                eventName: 'Dismissed',
              });
              setEditProfileModal(false);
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
      </BottomSheetProvider>
      <MatchSuggestionListener
        onSuggestionReceived={showMatchSuggestionModal}
      />
      <Modal transparent animationType="fade" visible={showPauseModal}>
        <PauseModeModal
          onDismiss={() => {
            setShowPauseModal(false);
          }}
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={
          user?.shouldForceVerify && user.verificationState !== 'VERIFIED'
            ? isFocused
            : false
        }
      >
        <ForceVerificationModal
          navigateToProfileEdit={() => {
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
              params: {},
            });
          }}
          navigateToVerification={() => {
            navigation.navigate('ProfileVerification', {
              screen: 'PoseVerificationInstructions',
            });
          }}
        />
      </Modal>
    </>
  );
};

const MatchSuggestionListener = ({
  onSuggestionReceived,
}: MatchSuggestionListenerProps) => {
  usePendingMatches({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
    onSuccess: (data) => {
      if (data.length > 0) {
        onSuggestionReceived();
      }
    },
  });

  return null;
};

export default HomeScreen;
