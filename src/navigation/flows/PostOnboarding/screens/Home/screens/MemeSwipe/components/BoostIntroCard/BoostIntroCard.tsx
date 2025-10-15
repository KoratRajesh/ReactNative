import {
  ActivateBoostModal,
  ProfileBoostActivatedInfoModal,
  ProfileBoostActivationScreen,
} from '@navigation/flows/PostOnboarding/screens/ProfileBoost';
import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, Modal, StyleSheet, View } from 'react-native';
import {
  BaseButton,
  OutlinedText,
  ProfileBoostIcon,
  StyledText,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFetchAvailableItems, useUserDetailsQuery } from '@hooks';

import CardFrame from '../CardFrame';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationProp } from '../../../MemeSwipe/types';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { PurchasableGroupTypes } from '@types';
import { useNavigation } from '@react-navigation/native';

const BoostIntroCard = ({ isFirstCard }: Props) => {
  const { data: photoUrl } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
  });
  const { data: availableItems } = useFetchAvailableItems({});
  const boostProfileAvailable =
    availableItems?.itemsAvailable?.boostProfile ?? 0 > 0;
  const progressAnim = useRef(new Animated.Value(100)).current;
  const navigation = useNavigation<NavigationProp>();
  const [isBoostActivationModalVisible, setIsBoostActivationModalVisible] =
    useState(false);
  const [isBoostProfileInfoModalVisible, setIsBoostProfileInfoModalVisible] =
    useState(false);
  const [isActivateBoostModalVisible, setIsActivateBoostModalVisible] =
    useState(false);

  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');

  const onPaymentSuccess = useCallback(
    (
      groupType: PurchasableGroupTypes | '',
      label: string,
      didBuySomething: boolean
    ) => {
      if (didBuySomething) {
        setType(groupType);
        setInvoiceTitle(label);
        setIsInvoiceModalVisible(true);
      }
    },
    []
  );
  const duration = 3000;
  const outlineColor = '#3A3F28';

  useEffect(() => {
    if (isFirstCard) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeCard,
        eventName: 'Boost Nudge Appeared',
      });
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [progressAnim, isFirstCard]);
  return (
    <CardFrame
      extraStyles={{
        borderWidth: 0,
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <LinearGradient
        colors={['#031418', '#031418', '#031418', '#031418']}
        locations={[0, 0.6, 0.7, 1]}
        style={{ ...StyleSheet.absoluteFillObject }}
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          width: '100%',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
        }}
      >
        <FastImage
          source={require('@images/profile-boost/boost-views-graphic.webp')}
          style={{
            height: 68,
            aspectRatio: 960 / 1194,
          }}
        />

        <View style={styles.frameImageWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/match-recommendation-screen/profile-screen-frame.webp')}
            style={styles.profileScreenFrameImage}
          />
          <FastImage
            resizeMode="cover"
            source={{ uri: photoUrl }}
            style={styles.profileImage}
          />
        </View>
        <FastImage
          source={require('@images/profile-boost/boost-time-graphic.webp')}
          style={{
            height: 68,
            aspectRatio: 1100 / 1229,
          }}
        />
      </View>
      <FastImage
        source={require('@images/profile-boost/boost-cloud-dark.webp')}
        style={{
          width: '100%',
          aspectRatio: 15000 / 5400,
        }}
      />
      <View
        style={{
          flexDirection: 'column',
          alignContent: 'center',
          justifyContent: 'center',
          width: '100%',
          alignSelf: 'center',
        }}
      >
        <View style={{ gap: 8, alignItems: 'center' }}>
          <OutlinedText
            outlineColor={outlineColor}
            outlineThickness={2.4}
            shadowVariant="xl"
            style={{ color: colors.background.tidalGreen }}
            variant="h-bold"
          >
            Profile Boost
          </OutlinedText>
        </View>
        <StyledText
          variant="b1-m"
          style={{
            color: colors.common.white,
          }}
        >
          {'Get more Visibility -> Likes -> Matches'}
        </StyledText>
        <View style={{ height: dimensions[8] }} />
        <BaseButton
          icon={<ProfileBoostIcon />}
          label="Boost now for 6 hours"
          size="mdStreach"
          onPress={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.MemeCard,
              eventName: 'Boost clicked CTA',
            });
            if (boostProfileAvailable) {
              navigation.navigate('UserProfile', {
                screen: 'UserProfileOverview',
                params: {
                  openBoostProfile: true,
                },
              });
            } else {
              navigation.navigate('Monetization', {
                screen: 'Pricing',
                params: {
                  groupType: 'BOOST_PROFILE',
                  isSwipeable: true,
                  onSuccess: onPaymentSuccess,
                  source: 'Boost Profile Meme Intro Card',
                },
              });
            }
          }}
        />
      </View>
      <View style={styles.progressContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <Modal
        transparent
        animationType="fade"
        visible={isBoostActivationModalVisible}
      >
        <ProfileBoostActivationScreen
          onAnimationFinish={() => {
            setIsBoostActivationModalVisible(false);
            setTimeout(() => {
              setIsBoostProfileInfoModalVisible(true);
            }, 700);
          }}
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={isBoostProfileInfoModalVisible}
      >
        <ProfileBoostActivatedInfoModal
          onDismiss={() => setIsBoostProfileInfoModalVisible(false)}
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={isActivateBoostModalVisible}
      >
        <ActivateBoostModal
          source="Boost Profile Meme Intro Card"
          onDismiss={() => setIsActivateBoostModalVisible(false)}
          onBoostProfile={() => {
            setIsBoostActivationModalVisible(true);
          }}
        />
      </Modal>
      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => {
            setIsInvoiceModalVisible(false);
            if (type === 'BOOST_PROFILE') {
              setIsActivateBoostModalVisible(true);
            }
          }}
        />
      </Modal>
    </CardFrame>
  );
};

const styles = StyleSheet.create({
  frameImageWrap: {
    alignSelf: 'center',
    height: dimensions[50],
    top: 60,
    width: dimensions[50],
  },
  profileImage: {
    alignSelf: 'center',
    aspectRatio: 0.75,
    borderTopLeftRadius: borderRadii.xs,
    borderTopRightRadius: borderRadii.xs,
    bottom: 0,
    height: 160,
    position: 'absolute',
  },
  profileScreenFrameImage: {
    height: '100%',
    width: '100%',
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
  },
});

export type Props = {
  isFirstCard: boolean;
};

export default BoostIntroCard;
