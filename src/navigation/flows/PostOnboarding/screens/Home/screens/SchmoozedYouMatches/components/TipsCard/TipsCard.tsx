import { Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { StyledText } from '@components';
import { useUserDetailsQuery, useFetchAvailableItems } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import styles from './styles';
import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';

const TipsCard = () => {
  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const [randomKeyToRender, setRandomKeyToRender] = useState('memeSwipe');
  const premiumRef = useRef<AnimatedLottieView>(null);
  const { data: hasPremium } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      profileCompletionPercentage: data.profileCompletionPercentage,
      userMedia: data.userMedia,
    }),
  });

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

  const navigateToMemeSwipe = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Swipe Memes',
    });
    navigation.navigate('MemeSwipe');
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

  const isProfileComplete = userData?.profileCompletionPercentage === 100;

  const getRandonKeyToRender = useCallback(() => {
    const keysToInclude = ['memeSwipe'];

    if (!isProfileComplete) {
      keysToInclude.push('profile');
    }

    if (!hasPremium) {
      keysToInclude.push('premium');
    }

    return keysToInclude[Math.floor(Math.random() * keysToInclude.length)];
  }, [hasPremium, isProfileComplete]);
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
          'Get Schmooze Premium and increase your chances of getting a match by up to 5x!',
        onPress: navigateToPremiumScreen,
      },
      profile: {
        component: () => <EditProfileTip />,
        cardLabel:
          'Completed & verified profiles get up to 2x more likes. Don’t miss out!',
        onPress: openProfileEdit,
      },
      memeSwipe: {
        component: () => (
          <FastImage
            source={require('@images/schmoozed-you-matches-screen/memesFrog.webp')}
            style={styles.memesImage}
          />
        ),
        cardLabel:
          'Swipe memes regularly and increase your chances of getting likes & matches!',
        onPress: navigateToMemeSwipe,
      },
    };
    return viewsToBeRendered;
  }, [navigateToMemeSwipe, navigateToPremiumScreen, openProfileEdit]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const unsubscribe = navigation.addListener('focus', () => {
      const randonKey = getRandonKeyToRender();
      if (randonKey === 'premium') {
        timeout = setTimeout(() => {
          premiumRef.current?.play();
        }, 100);
      }
      setRandomKeyToRender(getRandonKeyToRender());
    });

    // Return the function to unsubscribe from the event so it gets removed on unmount
    return () => {
      unsubscribe();
      clearTimeout(timeout);
    };
  }, [getRandonKeyToRender, navigation]);

  return (
    <>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FastImage
            source={require('@images/schmoozed-you-matches-screen/Tips.webp')}
            style={styles.tipsLogo}
          />
          <StyledText style={styles.cardHeaderText} variant="b2-m">
            Tips & tricks
          </StyledText>
        </View>
        <Pressable
          style={styles.cardContentWrapper}
          onPress={tipsMapping[randomKeyToRender].onPress}
        >
          <View style={styles.cardContent}>
            {tipsMapping[randomKeyToRender].component()}
            <StyledText style={styles.cardDescription} variant="b2-m">
              {tipsMapping[randomKeyToRender].cardLabel}
            </StyledText>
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
        <StyledText variant="b2-m">{`Update Profile (${userData?.profileCompletionPercentage}%)`}</StyledText>
      </View>
    </View>
  );
};
