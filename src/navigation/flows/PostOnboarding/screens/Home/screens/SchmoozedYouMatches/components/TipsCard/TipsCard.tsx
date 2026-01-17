import { AnalyticsManager, EventEnum } from '@managers';
import { CardHeader, TipsCarousel } from './components';
import { Pressable, View } from 'react-native';
import { useCallback } from 'react';
import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

const TipsCard = () => {
  // const onPaymentSuccess = (
  //   type: PurchasableGroupTypes | '',
  //   label: string,
  //   ifDidBuySomething: boolean
  // ) => {
  //   if (ifDidBuySomething) {
  //     //
  //   }
  // };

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
      screen: 'PremiumTiers',
      params: {
        groupType: 'SUBSCRIPTION_PLUS',
        source: 'Empty Schmoozed You Tab',
      },
    });
    // navigation.navigate('Monetization', {
    //   screen: 'Pricing',
    //   params: {
    //     groupType: 'ALL',
    //     isSwipeable: true,
    //     onSuccess: onPaymentSuccess,
    //     source: 'Empty Schmoozed You Tab',
    //   },
    // });
  }, [navigation]);

  return (
    <View style={styles.card}>
      <Pressable style={styles.cardContentWrapper}>
        <View style={styles.cardContent}>
          <CardHeader />
          <View style={styles.carouselWrapper}>
            <TipsCarousel
              navigateToPremiumScreen={navigateToPremiumScreen}
              openProfileEdit={openProfileEdit}
            />
          </View>
        </View>
      </Pressable>
    </View>
  );
};

export default TipsCard;
