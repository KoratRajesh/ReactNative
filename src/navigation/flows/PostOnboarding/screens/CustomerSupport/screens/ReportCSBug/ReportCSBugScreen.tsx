import { AnalyticsManager, EventEnum } from '@managers';
import {
  BaseButton,
  CrossIcon,
  IconButton,
  LoadingModal,
  OutlinedText,
  PlusIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Modal, Platform, Pressable, View } from 'react-native';
import { colors, dimensions, gridSystem } from '@foundation';
import { createTextMessage, getImageFromGallery } from '@utils';
import {
  useCSChatRoomIdQuery,
  useCreateCSTicket,
  useCsChatRoomDetailsQuery,
  useFetchCsFaqs,
  useSendCSMessageMutation,
  useUserDetailsQuery,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import TextArea from '../../../UserProfile/screens/UserProfileEdit/components/TextArea';
import { createMediaMessage } from '../../../ChatMessages/utils';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const ReportCSBugScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { data: chatRoomId } = useCSChatRoomIdQuery();
  const { data: csFaqs } = useFetchCsFaqs();
  const { mutate, isLoading } = useCreateCSTicket({
    onSuccess: () => {
      setTimeout(() => {
        navigation.replace('CSChatMessages');
      }, 100);
    },
  });

  const { mutate: sendCSMessage } = useSendCSMessageMutation();

  const { data: csChatRoomDetails } = useCsChatRoomDetailsQuery({
    roomId: chatRoomId ?? '',
  });

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const [queryFormData, setQueryFormData] = useState({
    imageUri: '',
    reportText: '',
  });

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onPressAddScreenshot = async () => {
    try {
      const image = await getImageFromGallery({
        cropperOptions: {
          ...(Platform.OS === 'ios' && {
            height: 800,
            width: 800,
          }),
        },
      });
      if (!image) return;
      const localPath = image.path;
      // const type = 'CHAT_IMAGE';
      // const data = await uploadImageToS3({
      //   type,
      //   filePath: localPath,
      // });
      setQueryFormData({
        ...queryFormData,
        imageUri: localPath,
      });
    } catch (error) {
      console.log('error', error);
    }
  };

  const onPressSend = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'Send pressed in Report CS bug',
    });
    const query = queryFormData.reportText.trim();
    const hasImage = queryFormData.imageUri.length > 0;
    const message = hasImage
      ? createMediaMessage({
          content: [
            { url: queryFormData.imageUri, type: 'image', caption: query },
          ],
          senderId: userId ?? 0,
          type: 'media',
          width: CHAT_BUBBLE_WIDTH,
        })
      : createTextMessage({
          content: query,
          senderId: userId ?? 0,
          type: 'text',
        });
    if (
      csChatRoomDetails?.queryStatus &&
      csChatRoomDetails?.queryStatus !== 'RESOLVED'
    ) {
      sendCSMessage({
        chatRoomId: chatRoomId ?? '',
        message,
        sentFrom: 'CUSTOMER',
      });
      navigation.replace('CSChatMessages');
    } else {
      const tagId = csFaqs?.data.find(
        (faq) => faq.category === 'Report a bug'
      )?.tagId;
      if (!tagId) return;
      mutate({
        tagId: tagId,
        messageDetails: {
          message,
          sentFrom: 'CUSTOMER',
        },
      });
    }
  };

  const onPressRemoveImage = () => {
    setQueryFormData({
      ...queryFormData,
      imageUri: '',
    });
  };

  const hasImage = queryFormData.imageUri.length > 0;

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <TopNavIconButton
            size="md"
            icon={
              <CrossIcon color={colors.primary.yaleBlue} size={dimensions[5]} />
            }
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText variant="h2-pro">Schmooze Support</OutlinedText>
        </View>
        <View style={styles.innerWrapper}>
          <View style={styles.inputContainer}>
            <StyledText variant="h4">What went wrong?</StyledText>
            <TextArea
              multiline
              blurOnSubmit={false}
              numberOfLines={3}
              placeholder={`Share more details...`}
              placeholderTextColor={colors.typography.tDisabled}
              onChangeText={(text) =>
                setQueryFormData({ ...queryFormData, reportText: text })
              }
            />
          </View>
          <View style={styles.inputContainer}>
            <StyledText variant="h4">Add screenshot (optional)</StyledText>
            <Pressable
              style={[
                styles.screenshotWrapper,
                !hasImage && styles.plusWrapper,
              ]}
              onPress={onPressAddScreenshot}
            >
              <Show
                when={hasImage}
                fallback={
                  <IconButton
                    icon={<PlusIcon color={colors.common.white} />}
                    onPress={onPressAddScreenshot}
                  />
                }
              >
                <>
                  <FastImage
                    source={{ uri: queryFormData.imageUri }}
                    style={styles.image}
                  />
                  <View style={styles.crossWrapper}>
                    <IconButton
                      icon={<CrossIcon color={colors.common.white} size={12} />}
                      size="sm"
                      onPress={onPressRemoveImage}
                    />
                  </View>
                </>
              </Show>
            </Pressable>
          </View>
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          isDisabled={queryFormData.reportText.length === 0 || isLoading}
          isLoading={isLoading}
          label="Send"
          onPress={onPressSend}
        />
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default ReportCSBugScreen;
