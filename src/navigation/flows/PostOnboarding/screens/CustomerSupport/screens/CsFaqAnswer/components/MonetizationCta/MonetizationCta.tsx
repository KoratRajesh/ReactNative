import { AnalyticsManager, EventEnum } from '@managers';
import { ArrowIcon, StyledText } from '@components';
import { Modal, Pressable, View } from 'react-native';
import { useCallback, useMemo, useState } from 'react';

import { CsFaqAnswerNavigationProp } from '../../types';
import FastImage from '@d11/react-native-fast-image';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { Props } from './types';
import { PurchasableGroupTypes } from '@types';
import { colors } from '@foundation';
import styles from '../FaqCta/styles';
import { useNavigation } from '@react-navigation/native';

const MonetizationCta = ({ type: ctaType }: Props) => {
  const navigation = useNavigation<CsFaqAnswerNavigationProp>();

  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');

  const onPaymentSuccess = (
    groupType: PurchasableGroupTypes | '',
    label: string,
    didBuySomething: boolean
  ) => {
    if (didBuySomething) {
      setType(groupType);
      setInvoiceTitle(label);
      setIsInvoiceModalVisible(true);
    }
  };

  const navigateToMonetization = useCallback(
    (type: PurchasableGroupTypes) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.CustomerSupport,
        eventName: 'CTA: Monetization',
        properties: {
          type,
        },
      });
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: type,
          isSwipeable: true,
          onSuccess: onPaymentSuccess,
          source: 'FAQ',
        },
      });
    },
    [navigation]
  );

  const renderedCta = useMemo(() => {
    switch (ctaType) {
      case 'READ_RECEIPT':
        return (
          <View style={styles.ctaWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/common/read-receipt-icon.webp')}
              style={styles.ctaIcon}
            />
            <StyledText style={{ flex: 1 }} variant="b2-m">
              Want to know if they read your message?{' '}
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b2-m"
              >
                Yes!
              </StyledText>
            </StyledText>
            <ArrowIcon color={colors.primary.yaleBlue} />
          </View>
        );

      case 'SUBSCRIPTION':
        return (
          <View style={styles.ctaWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/user-profile-edit-screen/premium-logo.webp')}
              style={styles.ctaIcon}
            />
            <StyledText style={{ flex: 1 }} variant="b2-m">
              Premium users are?{' '}
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b2-m"
              >
                10x more likely{' '}
              </StyledText>
              to get matches!
            </StyledText>
            <ArrowIcon color={colors.primary.yaleBlue} />
          </View>
        );

      default:
        break;
    }
  }, [ctaType]);

  return (
    <Pressable onPress={() => navigateToMonetization(ctaType)}>
      {renderedCta}
      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible((prev) => !prev)}
        />
      </Modal>
    </Pressable>
  );
};

export default MonetizationCta;
