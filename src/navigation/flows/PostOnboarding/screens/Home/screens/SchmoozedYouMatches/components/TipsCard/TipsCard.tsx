/* eslint-disable @typescript-eslint/no-unused-vars */
import { Dimensions, Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { StyledText } from '@components';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import styles from './styles';
import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { colors, dimensions } from '@foundation';
import { useCallback, useMemo, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { CardHeader } from './components';
import Carousel from 'react-native-reanimated-carousel';
import { FlatList } from 'react-native-gesture-handler';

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
  const renderItem = () => {
    return (
      <View style={styles.carouselWrapper}>
        <EditProfileTip />
        <StyledText style={styles.cardDescription} variant="b2-m">
          Complete your profile to 💯%, and get up to 5x more likes.
        </StyledText>
      </View>
    );
  };

  return (
    <>
      <View style={styles.card}>
        <Pressable
          style={styles.cardContentWrapper}
          // onPress={tipsMapping[randomKeyToRender].onPress}
        >
          <View style={styles.cardContent}>
            <CardHeader />
            <View style={{}}>
              <Carousel
                data={[0, 1, 2]}
                renderItem={renderItem}
                vertical={false}
                width={300}
                withAnimation={{
                  type: 'spring',
                  config: {
                    damping: 10,
                    mass: 1,
                    stiffness: 100,
                  },
                }}
              />
            </View>
            {/* <View style={styles.carouselWrapper}>
              <EditProfileTip />
              <StyledText style={styles.cardDescription} variant="b2-m">
                Complete your profile to 💯%, and get up to 5x more likes.
              </StyledText>
            </View> */}
            {/* <Carousel
              data={[0, 1]}
              style={styles.carouselWrapper}
              vertical={false}
              width={300}
              renderItem={({ item, index }) => {
                return (
                  <View style={styles.carouselItemWrapper}>
                  <EditProfileTip />
                  <StyledText style={styles.cardDescription} variant="b2-m">
                    Complete your profile to 💯%, and get up to 5x more likes.
                  </StyledText>
                  </View>
                );
              }}
            /> */}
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

const EditProfileTip = () => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      profileCompletionPercentage: data.profileCompletionPercentage,
      userMedia: data.userMedia,
    }),
  });

  const collapseProgress = useSharedValue(0);

  const imageWrapperStyle = useAnimatedStyle(() => {
    return {
      padding: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[1.5], dimensions[0.5]]
      ),
      width: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[23], dimensions[8]]
      ),
    };
  });

  return (
    <View style={{ marginBottom: 10 }}>
      <Animated.View style={[styles.imageWrapper, imageWrapperStyle]}>
        <ProfileProgressRing />
        <FastImage
          style={styles.image}
          source={{
            uri:
              (userData && userData.userMedia.length > 0
                ? userData.userMedia[0].photoUrl
                : '') ?? '',
          }}
        />
        <View style={styles.editIconWrapper}>
          <FastImage
            source={require('@images/user-profile-edit-screen/edit-fab.webp')}
            style={{
              height: dimensions[5],
              aspectRatio: 1,
            }}
          />
        </View>
      </Animated.View>
      <View style={styles.chipWrapper}>
        <StyledText variant="b2-m">{`${userData?.profileCompletionPercentage}%`}</StyledText>
      </View>
    </View>
  );
};
