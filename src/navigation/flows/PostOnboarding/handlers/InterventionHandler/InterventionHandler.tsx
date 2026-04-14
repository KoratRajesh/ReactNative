import { Modal } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import firestore from '@react-native-firebase/firestore';

import { Intervention, UserProfile } from '@types';

import { useQueryClient } from '@providers';

import {
  useFetchInitData,
  useSendFacebookEventMutation,
  useSendSnapchatEventMutation,
  useUserDetailsQuery,
} from '@hooks';

import { QueryKeyGenerator } from '@utils';

import { AnalyticsManager, EventEnum } from '@managers';

import { useFetchApiFromIntervention } from '../../utils';
import {
  ChatroomInterventionData,
  ItemType,
  PostOnboardingFlowNavigationProp,
} from '../../types';
import { useNavigation } from '@react-navigation/native';
import {
  ChatroomCreatedModal,
  ExternalModal,
  ResetCompleteIntervention,
} from '../../interventions';
import { ReferredModal } from '../../components';
import { Props } from './types';
import { BottomSheet, BottomSheetRef } from '@components';
import { ReferralBottomSheet } from '../../screens/UserProfile/screens/UserProfileOverview/components';
import { PreferenceTypes } from '../../screens/Preferences/types';

const InterventionHandler = ({ setPaymentSuccessData }: Props) => {
  const client = useQueryClient();
  const { data: user } = useUserDetailsQuery();
  const { fetchApiFromIntervention } = useFetchApiFromIntervention();
  const { mutateAsync: snapchatMutate } = useSendSnapchatEventMutation({});
  const { mutateAsync: facebookMutate } = useSendFacebookEventMutation({});

  const [openReferralAfterTimeout, setOpenReferralAfterTimeout] =
    useState(false);

  const [isReferralModalVisible, setIsReferralModalVisible] = useState({
    title: '',
    showModal: false,
    item_type: '',
    body: '',
    body2: '',
  });

  const [chatroomCreatedData, setChatroomCreatedData] =
    useState<ChatroomInterventionData>({
      title: '',
      body1: '',
      body2: '',
      isMatch: false,
      isMultiple: false,
      matchCount: 0,
      friendsCount: 0,
      showModal: false,
    });

  const [externalChatroomData, setExternalChatroomData] = useState<{
    modalMeta: {
      body: string;
      title: string;
      chatroomId: string;
      photoUrl: string;
      showModal: boolean;
    };
  }>({
    modalMeta: {
      body: '',
      title: '',
      chatroomId: '',
      photoUrl: '',
      showModal: false,
    },
  });
  const [showResetModal, setShowResetModal] = useState(false);

  const navigation = useNavigation<PostOnboardingFlowNavigationProp>();

  // const { data: config } = useFetchInitData({
  //   select: (data) => data.userAppConfig,
  //   notifyOnChangeProps: ['data'],
  // });

  const { data: isReferralFlowEnabled } = useFetchInitData({
    select: (data) => data.isReferralFlowEnabled,
  });

  const isMultipleChatrooms = useRef<boolean>(false);
  const referralSheetRef = useRef<BottomSheetRef>(null);

  // Ref mirror so the Firestore effect can read latest values without being
  // re-subscribed every time chatroomCreatedData changes (which caused an
  // infinite re-render / "Maximum update depth exceeded" crash).
  const chatroomCreatedDataRef = useRef(chatroomCreatedData);
  useEffect(() => {
    chatroomCreatedDataRef.current = chatroomCreatedData;
  }, [chatroomCreatedData]);

  useEffect(() => {
    const userId = user?.userId ?? 0;
    if (userId === 0) return;

    const query = firestore()
      .collection('user_interventions')
      .doc(userId.toString())
      .collection('interventions')
      .where('is_consumed', '==', false)
      .where('is_deleted', '==', false);
    const unsubscribe = query.onSnapshot(async (querySnapshot) => {
      if (querySnapshot)
        for (const docChange of querySnapshot.docChanges()) {
          if (docChange.type === 'added' || docChange.type === 'modified') {
            const interventionData = docChange.doc.data() as Intervention;
            if (interventionData.type === 'RESET') {
              client.setQueryData(
                QueryKeyGenerator.SelfUser(),
                (prev: UserProfile) => {
                  return {
                    ...prev,
                    isResetOperationPending: false,
                  };
                }
              );
              navigation.reset({
                index: 0,
                routes: [
                  {
                    name: 'Home',
                  },
                ],
              });
              setTimeout(() => {
                setShowResetModal(true);
                AnalyticsManager.logEvent({
                  eventType: EventEnum.FreshStartPopUp,
                  eventName: 'Appeared',
                });
              }, 1000);
            }
            if (interventionData.type === 'PROFILE_COMPLETION') {
              const { api_type, fetch_api } = interventionData.api_fetch_meta;
              fetchApiFromIntervention({ api_type, fetch_api });
              setPaymentSuccessData({
                body: interventionData.modal_meta.body_1,
                item_type: interventionData.subtype as ItemType,
                showModal: interventionData.modal_meta.show_modal,
                title: interventionData.modal_meta.title,
                body2: interventionData.modal_meta.body_2 ?? undefined,
              });
            } else if (interventionData.type === 'REFERRAL') {
              const { api_type, fetch_api } = interventionData.api_fetch_meta;
              switch (interventionData.subtype) {
                case 'REFERRER_USERS_JOINED':
                  fetchApiFromIntervention({ api_type, fetch_api });
                  setIsReferralModalVisible((prev) => ({
                    ...prev,
                    body: interventionData.modal_meta.body_1,
                    body2: interventionData.modal_meta.body_2,
                    showModal: chatroomCreatedDataRef.current.showModal
                      ? false
                      : interventionData.modal_meta.show_modal,
                    title: interventionData.modal_meta.title,
                  }));
                  if (chatroomCreatedDataRef.current.showModal) {
                    setOpenReferralAfterTimeout(true);
                  }
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.InviteFriendsPopup,
                    eventName: 'Appeared',
                    properties: {
                      event: 'Friends Joined',
                    },
                  });
                  break;
                case 'SUPERLIKE':
                case 'COMPLIMENT':
                case 'TWO_X_MEMES':
                case 'SUBSCRIPTION':
                case 'READ_RECEIPT':
                  fetchApiFromIntervention({ api_type, fetch_api });
                  setPaymentSuccessData({
                    body: interventionData.modal_meta.body_1,
                    item_type: interventionData.subtype as ItemType,
                    showModal: interventionData.modal_meta.show_modal,
                    title: interventionData.modal_meta.title,
                    body2: interventionData.modal_meta.body_2 ?? undefined,
                  });
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.InviteFriendsPopup,
                    eventName: 'Appeared',
                    properties: {
                      event: 'Reward Granted',
                      identifier: interventionData.identifier,
                    },
                  });
                  break;
                default:
                  break;
              }
              if (!interventionData.is_consumed) {
                const currentTimeStamp = Date.now();
                await docChange.doc.ref.update({
                  is_consumed: true,
                  consumed_at: currentTimeStamp,
                });
              }
              break;
            } else if (interventionData.type === 'CHATROOM_CREATED') {
              if (interventionData.subtype === 'BFF') {
                // TODO: CHANGE LOGIC
                // const chatroom = await getChatroomFromDB({
                //   database,
                //   chatroomId:
                //     interventionData.modal_meta.other_meta?.chatroom_id ?? '',
                // });
                // const chatroomData = chatroom
                //   ? (JSON.parse(chatroom?.chatroom) as ChatRoom)
                //   : undefined;
                // const selfUser = chatroomData
                //   ? chatroomData.userList.filter(
                //       (user) => user.userId === userId
                //     )[0]
                //   : undefined;
                // if (
                //   (!selfUser ||
                //     !selfUser.lastReadTime ||
                //     selfUser.lastReadTime === 0) &&
                //   !(
                //     chatroomData?.isClosed ||
                //     chatroomData?.invisibleToUserIds?.includes(userId)
                //   )
                // ) {
                //   if (!isMultipleChatrooms.current) {
                //     chatroomsIntervention.current.push(
                //       interventionData.modal_meta.other_meta?.chatroom_id ?? ''
                //     );
                //     setChatroomCreatedData({
                //       body1: interventionData.modal_meta.body_1,
                //       body2: interventionData.modal_meta.body_2,
                //       otherMeta: {
                //         chatroomId:
                //           interventionData.modal_meta.other_meta?.chatroom_id,
                //         otherUserId:
                //           interventionData.modal_meta.other_meta?.other_user_id,
                //         otherUserName:
                //           interventionData.modal_meta.other_meta
                //             ?.other_user_name,
                //         otherUserUrl:
                //           interventionData.modal_meta.other_meta
                //             ?.other_user_pic_url,
                //       },
                //       friendsCount: 1,
                //       matchCount: 0,
                //       showModal: false,
                //       isMultiple: false,
                //       title: interventionData.modal_meta.title,
                //       isMatch: true,
                //     });
                //     isMultipleChatrooms.current = true;
                //   } else if (
                //     !chatroomsIntervention.current.includes(
                //       interventionData.modal_meta.other_meta?.chatroom_id ?? ''
                //     )
                //   ) {
                //     chatroomsIntervention.current.push(
                //       interventionData.modal_meta.other_meta?.chatroom_id ?? ''
                //     );
                //     setChatroomCreatedData((prev) => {
                //       return {
                //         ...prev,
                //         isMultiple: true,
                //         friendsCount: prev.friendsCount + 1,
                //         multiplePhotos: [
                //           prev.otherMeta?.otherUserUrl ?? '',
                //           interventionData.modal_meta.other_meta
                //             ?.other_user_pic_url ?? '',
                //         ],
                //       };
                //     });
                //   }
                // }
              } else if (interventionData.subtype === 'MATCH') {
                // TODO: Change Logic.
                // if (config && config.firstChatroomId === 'NA') {
                //   initMutate({
                //     firstChatroomId:
                //       interventionData.modal_meta.other_meta?.chatroom_id ?? '',
                //   });
                // }
                // const chatroom = await getChatroomFromDB({
                //   database,
                //   chatroomId:
                //     interventionData.modal_meta.other_meta?.chatroom_id ?? '',
                // });
                // const chatroomData = chatroom
                //   ? (JSON.parse(chatroom?.chatroom) as ChatRoom)
                //   : undefined;
                // const selfUser = chatroomData
                //   ? chatroomData.userList.filter(
                //       (user) => user.userId === userId
                //     )[0]
                //   : undefined;
                // if (
                //   (!selfUser ||
                //     !selfUser.lastReadTime ||
                //     selfUser.lastReadTime === 0) &&
                //   !(
                //     chatroomData?.isClosed ||
                //     chatroomData?.invisibleToUserIds?.includes(userId)
                //   )
                // ) {
                //   if (!isMultipleChatrooms.current) {
                //     chatroomsIntervention.current.push(
                //       interventionData.modal_meta.other_meta?.chatroom_id ?? ''
                //     );
                //     setChatroomCreatedData({
                //       body1: interventionData.modal_meta.body_1,
                //       body2: interventionData.modal_meta.body_2,
                //       otherMeta: {
                //         chatroomId:
                //           interventionData.modal_meta.other_meta?.chatroom_id,
                //         otherUserId:
                //           interventionData.modal_meta.other_meta?.other_user_id,
                //         otherUserName:
                //           interventionData.modal_meta.other_meta
                //             ?.other_user_name,
                //         otherUserUrl:
                //           interventionData.modal_meta.other_meta
                //             ?.other_user_pic_url,
                //       },
                //       friendsCount: 0,
                //       matchCount: 1,
                //       showModal: false,
                //       isMultiple: false,
                //       title: interventionData.modal_meta.title,
                //       isMatch: true,
                //     });
                //     isMultipleChatrooms.current = true;
                //   } else if (
                //     !chatroomsIntervention.current.includes(
                //       interventionData.modal_meta.other_meta?.chatroom_id ?? ''
                //     )
                //   ) {
                //     chatroomsIntervention.current.push(
                //       interventionData.modal_meta.other_meta?.chatroom_id ?? ''
                //     );
                //     setChatroomCreatedData((prev) => {
                //       return {
                //         ...prev,
                //         isMultiple: true,
                //         matchCount: prev.matchCount + 1,
                //         multiplePhotos: [
                //           prev.otherMeta?.otherUserUrl ?? '',
                //           interventionData.modal_meta.other_meta
                //             ?.other_user_pic_url ?? '',
                //         ],
                //       };
                //     });
                //   }
                // }
              }
              if (interventionData.subtype === 'EXTERNAL') {
                setExternalChatroomData({
                  modalMeta: {
                    body: interventionData.modal_meta.body_1,
                    title: interventionData.modal_meta.title,
                    chatroomId:
                      interventionData.modal_meta.other_meta?.chatroom_id ?? '',
                    photoUrl:
                      interventionData.modal_meta.other_meta?.logo ?? '',
                    showModal: true,
                  },
                });
              }
            } else if (interventionData.type === 'AD_OPTIMISATION') {
              snapchatMutate({
                eventName: 'PURCHASE',
              });
              facebookMutate({ eventName: interventionData.subtype });
              AnalyticsManager.registerAdsEvent(interventionData.subtype);
              AnalyticsManager.registerAppsflyerEventForAttribution(
                interventionData.subtype
              );
            }
            if (!interventionData.is_consumed) {
              const currentTimeStamp = Date.now();
              docChange.doc.ref.update({
                is_consumed: true,
                consumed_at: currentTimeStamp,
              });
            }
          }
        }

      if (
        chatroomCreatedDataRef.current.otherMeta &&
        !chatroomCreatedDataRef.current.showModal
      ) {
        isMultipleChatrooms.current = false;
        setChatroomCreatedData((prev) => {
          return {
            ...prev,
            showModal: true,
          };
        });
      }
    });
    return () => {
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchApiFromIntervention, isReferralFlowEnabled, user?.userId]);

  return (
    <>
      <Modal transparent visible={isReferralModalVisible.showModal}>
        <ReferredModal
          body1={isReferralModalVisible.body}
          body2={isReferralModalVisible.body2}
          title={isReferralModalVisible.title}
          onInviteFriends={() => referralSheetRef.current?.present()}
          onClose={() =>
            setIsReferralModalVisible((prev) => ({ ...prev, showModal: false }))
          }
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={chatroomCreatedData.showModal}
      >
        <ChatroomCreatedModal
          data={chatroomCreatedData}
          onDismiss={() => {
            isMultipleChatrooms.current = false;
            setChatroomCreatedData((prev) => {
              return {
                ...prev,
                otherMeta: undefined,
                showModal: false,
                isMultiple: false,
                multiplePhotos: [],
              };
            });
            if (openReferralAfterTimeout) {
              setOpenReferralAfterTimeout(false);
              setTimeout(() => {
                setIsReferralModalVisible((prev) => ({
                  ...prev,
                  showModal: true,
                }));
              }, 1000);
            }
          }}
        />
      </Modal>

      <Modal transparent visible={isReferralModalVisible.showModal}>
        <ReferredModal
          body1={isReferralModalVisible.body}
          body2={isReferralModalVisible.body2}
          title={isReferralModalVisible.title}
          onInviteFriends={() => referralSheetRef.current?.present()}
          onClose={() =>
            setIsReferralModalVisible((prev) => ({ ...prev, showModal: false }))
          }
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={chatroomCreatedData.showModal}
      >
        <ChatroomCreatedModal
          data={chatroomCreatedData}
          onDismiss={() => {
            isMultipleChatrooms.current = false;
            setChatroomCreatedData((prev) => {
              return {
                ...prev,
                otherMeta: undefined,
                showModal: false,
                isMultiple: false,
                multiplePhotos: [],
              };
            });
            if (openReferralAfterTimeout) {
              setOpenReferralAfterTimeout(false);
              setTimeout(() => {
                setIsReferralModalVisible((prev) => ({
                  ...prev,
                  showModal: true,
                }));
              }, 1000);
            }
          }}
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={externalChatroomData.modalMeta.showModal}
      >
        <ExternalModal
          data={externalChatroomData.modalMeta}
          onDismiss={() => {
            setExternalChatroomData((prev) => {
              return {
                ...prev,
                modalMeta: {
                  ...prev.modalMeta,
                  showModal: false,
                },
              };
            });
          }}
        />
      </Modal>

      <Modal transparent animationType="fade" visible={showResetModal}>
        <ResetCompleteIntervention
          onPressSelectVibe={() => {
            setShowResetModal(false);
            navigation.navigate('Preferences', {
              preference: PreferenceTypes.MEME_PREFERENCE,
            });
          }}
        />
      </Modal>
      <BottomSheet ref={referralSheetRef} paddingBottom={0}>
        <ReferralBottomSheet source="Profile Landing Page" />
      </BottomSheet>
    </>
  );
};

export default InterventionHandler;

/*
            // if (isMultipleChatrooms.current) {
            //   setChatroomCreatedData((prev) => {
            //     return {
            //       ...prev,
            //       isMultiple: true,
            //       isMatch: true,
            //       multiplePhotos: [
            //         prev.otherMeta?.otherUserUrl ?? '',
            //         interventionData.modal_meta.other_meta
            //           ?.other_user_pic_url ?? '',
            //       ],
            //     };
            //   });
            // } else {
            //   isMultipleChatrooms.current = true;
            //   setChatroomCreatedData({
            //     body1: interventionData.modal_meta.body_1,
            //     body2: interventionData.modal_meta.body_2,
            //     otherMeta: {
            //       chatroomId:
            //         interventionData.modal_meta.other_meta?.chatroom_id,
            //       otherUserId:
            //         interventionData.modal_meta.other_meta?.other_user_id,
            //       otherUserName:
            //         interventionData.modal_meta.other_meta?.other_user_name,
            //       otherUserUrl:
            //         interventionData.modal_meta.other_meta?.other_user_pic_url,
            //     },
            //     showModal: false,
            //     isMultiple: false,
            //     title: interventionData.modal_meta.title,
            //     isMatch: true,
            //   });
            // }
*/
