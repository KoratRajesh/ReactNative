import { Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { BottomSheetProvider, ScreenFrame, Show } from '@components';

import {
  useAppAssets,
  useCSChatRoomIdQuery,
  useUserDetailsQuery,
} from '@hooks';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { useUpdateLastReadTimeMutation } from '@hooks';
import {
  KeyboardAdjustableFrame,
  MessagesPageHeader,
} from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import {
  InputBox,
  MessageList,
} from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/CSChatMessagesList/components';
import { useCallback, useEffect, useState } from 'react';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import { useQueryClient } from '@providers';
import { useIsFocused } from '@react-navigation/native';
import { PhotoApprovalModal } from '../../components';

const MIN_BOTTOM_PADDING = dimensions[5];

const CSChatMessagesListScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
    paddingTop: Math.max(dimensions[14], top),
  };
  const photo = route.params.profilePic;
  const { mutate } = useUpdateLastReadTimeMutation();
  const { data: booUri } = useAppAssets({
    select: (data) => data.other['schmooze-boo'],
  });

  const navigateToPrevScreen = () => {
    if (chatRoomId)
      mutate({
        chatRoomId: chatRoomId,
        isCustomerSupport: true,
      });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { data: chatRoomId } = useCSChatRoomIdQuery();
  const { data: userData } = useUserDetailsQuery();

  const isFocused = useIsFocused();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const client = useQueryClient();
  const marchForward = useCallback(() => {
    setIsModalVisible(false);
    navigation.replace('Schmoozer', {
      profilePic: photo,
    });
  }, [navigation, photo]);
  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${userData?.userId ?? 0}`);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const data = doc.data();

      if (!data) return;
      const humanFaceReviewState = data['human_face_review_state'];
      if (
        humanFaceReviewState === 'APPROVED' &&
        humanFaceReviewState != userData?.humanFaceReviewState
      ) {
        client.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (prev: UserProfile) => {
            return {
              ...prev,
              humanFaceReviewState: 'APPROVED',
            };
          }
        );
        setIsModalVisible(true);
      }
    });
    return () => {
      unsubscribe();
    };
  }, [client, navigation, photo, userData]);
  return (
    <ScreenFrame>
      <BottomSheetProvider>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <MessagesPageHeader
              avatarUrl={booUri ?? ''}
              name="Schmooze boo"
              onBackPress={navigateToPrevScreen}
            />
          </View>
          <KeyboardAdjustableFrame style={styles.keyboardFrame}>
            <FastImage
              source={require('@images/common/doodle-black.webp')}
              style={{
                position: 'absolute',
                bottom: 66,
                left: 0,
                right: 0,
                width: '100%',
                top: 0,
                opacity: 0.06,
              }}
            />
            <Show
              fallback={<View style={styles.listFallback} />}
              when={!!chatRoomId}
            >
              <MessageList chatRoomId={chatRoomId!} />
            </Show>
            <InputBox chatRoomId={chatRoomId} />
          </KeyboardAdjustableFrame>
        </View>
      </BottomSheetProvider>

      <Modal
        transparent
        animationType="fade"
        visible={isFocused ? isModalVisible : false}
      >
        <PhotoApprovalModal onSubmit={marchForward} />
      </Modal>
    </ScreenFrame>
  );
};

export default CSChatMessagesListScreen;
