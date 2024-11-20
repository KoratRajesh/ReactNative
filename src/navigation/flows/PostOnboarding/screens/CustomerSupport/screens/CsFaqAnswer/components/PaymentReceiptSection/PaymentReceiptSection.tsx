import { Pressable, View } from 'react-native';

import {
  ArrowIcon,
  BottomModal,
  IconButton,
  InfoIcon,
  PlusIcon,
  StyledText,
  BottomModalRef,
  CrossIcon,
} from '@components';
import { colors } from '@foundation';

import { CsFaqAnswerNavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import styles from './styles';
import { Props } from './types';
import { useRef } from 'react';
import FastImage from 'react-native-fast-image';

const PaymentReceiptSection = ({ ctaText }: Props) => {
  const navigation = useNavigation<CsFaqAnswerNavigationProp>();
  const bottomModalRef = useRef<BottomModalRef>(null);

  const onPress = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false },
    });
  };

  const onPressInfo = () => {
    bottomModalRef.current?.present();
  };

  const onCloseModal = () => {
    bottomModalRef.current?.dismiss();
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.infoWrapper}>
        <View style={styles.infoIcon}>
          <InfoIcon color={colors.primary.yaleBlue} />
        </View>
        <View>
          <StyledText style={styles.infoText} variant="b2-m">
            In case of any issues, please send us the order number and
            screenshot of order email sent by Google Play Store on Support chat
            in the Chats tab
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
            source={require('@images/customer-support/payment-receipt-info.webp')}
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
