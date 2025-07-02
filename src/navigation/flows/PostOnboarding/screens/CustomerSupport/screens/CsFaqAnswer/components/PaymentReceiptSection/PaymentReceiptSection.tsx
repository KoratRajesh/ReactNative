import { AnalyticsManager, EventEnum } from '@managers';
import {
  ArrowIcon,
  BottomModal,
  BottomModalRef,
  CrossIcon,
  IconButton,
  InfoIcon,
  PlusIcon,
  StyledText,
} from '@components';
import { Platform, Pressable, View } from 'react-native';
import { colors, gridSystem } from '@foundation';
import {
  useCSChatRoomIdQuery,
  useCreateCSTicket,
  useCsChatRoomDetailsQuery,
  useFetchCsFaqs,
  useSendCSMessageMutation,
  useUserDetailsQuery,
} from '@hooks';

import { CsFaqAnswerNavigationProp } from '../../types';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { createMediaMessage } from '@navigation/flows/PostOnboarding/screens/ChatMessages/utils';
import { getImageFromGallery } from '@utils';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useRef } from 'react';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const PaymentReceiptSection = ({ ctaText }: Props) => {
  const navigation = useNavigation<CsFaqAnswerNavigationProp>();
  const bottomModalRef = useRef<BottomModalRef>(null);
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { data: csFaqs } = useFetchCsFaqs();

  const { mutate: sendCSMessage } = useSendCSMessageMutation({
    onMutate: () => {
      navigation.replace('CSChatMessages');
    },
  });

  const { mutate: createCSTicket } = useCreateCSTicket({
    onMutate: () => {
      navigation.replace('CSChatMessages');
      return true;
    },
  });

  const { data: chatRoomId } = useCSChatRoomIdQuery();
  const { data: csChatRoomDetails } = useCsChatRoomDetailsQuery({
    roomId: chatRoomId ?? '',
  });

  const handleSubmitImage = async (localPath: string) => {
    const message = createMediaMessage({
      content: [{ url: localPath, type: 'image' }],
      senderId: userId ?? 0,
      type: 'media',
      width: CHAT_BUBBLE_WIDTH,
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
    } else {
      const tagId = csFaqs?.data.find((faq) =>
        faq.category.includes('Premium features')
      )?.tagId;
      if (!tagId) return;
      createCSTicket({
        tagId: tagId,
        messageDetails: {
          message,
          sentFrom: 'CUSTOMER',
        },
      });
    }
  };

  const onPress = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Payment receipt',
    });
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
      await handleSubmitImage(localPath);
    } catch (error) {
      console.log('error', error);
    }
  };

  const onPressInfo = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Payment receipt info',
    });
    bottomModalRef.current?.present();
  };

  const onCloseModal = () => {
    bottomModalRef.current?.dismiss();
  };

  const storeImage =
    Platform.OS === 'ios'
      ? require('@images/customer-support/payment-receipt-info-ios.webp')
      : require('@images/customer-support/payment-receipt-info-android.webp');

  return (
    <View style={styles.wrapper}>
      <View style={styles.infoWrapper}>
        <View style={styles.infoIcon}>
          <InfoIcon color={colors.primary.yaleBlue} />
        </View>
        <View style={{ flex: 1 }}>
          <StyledText style={styles.infoText} variant="b2-m">
            In case of any issues, please send us the order number and
            screenshot of order email sent by{' '}
            {Platform.OS === 'ios' ? 'Apple App Store' : 'Google Play Store'} on
            Support chat in the Chats tab
          </StyledText>
          <Pressable onPress={onPressInfo}>
            <StyledText style={styles.linkText} variant="b2-m">
              What is this?
            </StyledText>
          </Pressable>
        </View>
      </View>
      <Pressable style={styles.ctaWrapper} onPress={onPress}>
        <IconButton icon={<PlusIcon color={colors.common.white} />} size="md" />
        <StyledText style={styles.ctaText} variant="b2-b">
          {ctaText}
        </StyledText>
        <ArrowIcon color={colors.primary.yaleBlue} />
      </Pressable>
      <BottomModal ref={bottomModalRef}>
        <View style={styles.modalWrapper}>
          <Pressable style={styles.crossIcon} onPress={onCloseModal}>
            <CrossIcon
              color={colors.primary.yaleBlue}
              size={28}
              strokeWidth={1.2}
            />
          </Pressable>
          <StyledText style={styles.modalHeader} variant="h3">
            Your order details email preview
          </StyledText>
          <FastImage
            resizeMode="contain"
            source={storeImage}
            style={styles.modalImage}
          />
          <StyledText style={styles.modalHelperText}>
            Where you can find your order number or ID. This is a sample image
            for reference
          </StyledText>
        </View>
      </BottomModal>
    </View>
  );
};

export default PaymentReceiptSection;
