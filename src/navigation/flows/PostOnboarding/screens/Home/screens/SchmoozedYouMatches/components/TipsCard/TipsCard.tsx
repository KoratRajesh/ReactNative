import { Modal, Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { AnalyticsManager, EventEnum } from '@managers';

import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import styles from './styles';
import { useCallback, useState } from 'react';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { TipsCarousel, CardHeader } from './components';
import { colors } from '@foundation';

const TipsCard = () => {
  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const onPaymentSuccess = (
    type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
    setIsInvoiceModalVisible(true);
  };

  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const openProfileEdit = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Update profile',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false, openCompletetionModal: true },
    });
  }, [navigation]);

  const navigateToPremiumScreen = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Premium',
    });
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'ALL',
        isSwipeable: true,
        onSuccess: onPaymentSuccess,
      },
    });
  }, [navigation]);

  return (
    <>
      <View style={styles.card}>
        <Pressable
          style={styles.cardContentWrapper}
          // onPress={tipsMapping[randomKeyToRender].onPress}
        >
          <View style={styles.cardContent}>
            <CardHeader onPaymentSuccess={onPaymentSuccess} />
            <View style={{ flex: 1, backgroundColor: colors.blueL3 }}>
              <TipsCarousel
                navigateToPremiumScreen={navigateToPremiumScreen}
                openProfileEdit={openProfileEdit}
              />
            </View>
          </View>
        </Pressable>
      </View>
      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal>
    </>
  );
};

export default TipsCard;
