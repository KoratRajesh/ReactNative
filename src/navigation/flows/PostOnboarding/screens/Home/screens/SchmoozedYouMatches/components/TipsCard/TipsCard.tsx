import { Modal, Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { AnalyticsManager, EventEnum } from '@managers';

import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import styles from './styles';
import { useCallback, useMemo, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { TipsCarousel, CardHeader } from './components';
import EditProfileTip from './components/EditProfileTip';
import { colors } from '@foundation';

const TipsCard = () => {
  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const premiumRef = useRef<AnimatedLottieView>(null);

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
      params: { incognitoStatus: false },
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

  const tipsMapping = useMemo(() => {
    const viewsToBeRendered = {
      premium: {
        component: () => (
          <AnimatedLottieView
            ref={premiumRef}
            autoPlay
            loop={false}
            style={styles.memesImage}
            source={{
              uri: 'https://vormir.schmooze.tech/app-assets/lotties/premium.json',
            }}
          />
        ),
        cardLabel:
          'Get Schmooze Premium and increase your chances of getting a match by up to 10x!',
        onPress: navigateToPremiumScreen,
      },
      profile: {
        component: () => <EditProfileTip />,
        cardLabel:
          'Completed & verified profiles get up to 2x more likes. Don’t miss out!',
        onPress: openProfileEdit,
      },
    };
    return viewsToBeRendered;
  }, [navigateToPremiumScreen, openProfileEdit]);

  console.log('tipsMapping', tipsMapping);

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
              <TipsCarousel />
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
