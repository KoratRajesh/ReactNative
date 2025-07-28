import { Dimensions, Modal, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  EditIcon,
  PremiumIcon,
  PrimaryButton,
  Show,
  StyledText,
  VerifyIcon,
} from '@components';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchAvailableItems,
  useIsMemeExhausted,
  useUserDetailsQuery,
} from '@hooks';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { colors } from '@foundation';
import {
  SYCommonEmptyProps,
  SYEditProfileNudgeProps,
  SyEmptySectionEnum,
  SYFallbackStateProps,
  SYNoProfileYetProps,
  SYUpgradeNudgeProps,
  SYVerifyProfileNudgeProps,
} from './types';
import { useNavigation } from '@react-navigation/native';
import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import { PurchasableGroupTypes } from '@types';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { AnalyticsManager, EventEnum } from '@managers';

const NoSchmoozedYouMatchesLayer = () => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const [index, setIndex] = useState(0);
  const { data: userData } = useUserDetailsQuery();
  const { data: hasPremium = false } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });
  const isProfileComplete = (userData?.profileCompletionPercentage ?? 0) == 100;
  const isProfileVerified = userData?.isProfileVerified ?? false;
  const isFemale = userData?.gender === 'Female';
  const [nudgeCards, setNudgeCards] = useState<SyEmptySectionEnum[]>([]);

  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string,
    ifDidBuySomething: boolean
  ) => {
    if (ifDidBuySomething) {
      setType(type);
      setInvoiceTitle(label);
      setIsInvoiceModalVisible(true);
    }
  };

  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();

  useEffect(() => {
    const cards: SyEmptySectionEnum[] = [];
    if (isFemale) {
      if (!isProfileVerified) cards.push('verify yourself');
      if (!isProfileComplete) cards.push('edit profile');
    } else {
      if (!hasPremium) cards.push('upgrade');
      if (!isProfileComplete) cards.push('edit profile');
      if (!isProfileVerified) cards.push('verify yourself');
    }
    setNudgeCards(cards);
  }, [hasPremium, isFemale, isProfileComplete, isProfileVerified]);

  const imageUrl = useMemo(() => {
    return userData?.userMedia?.[0]?.photoUrl ?? '';
  }, [userData?.userMedia]);

  const onPressVerify = () => {
    const retryVerificationAfterTs = userData?.retryVerificationAfterTs ?? 0;
    const verificationState = userData?.verificationState ?? '';
    const hasVerified = userData?.hasAnySuccessfulProfileVerification;
    const shouldBlockVerification =
      (retryVerificationAfterTs > Date.now() &&
        ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(verificationState)) ||
      hasVerified ||
      ['REJECTED__POSE_NOT_MATCH', 'REJECTED__FACE_NOT_MATCH'].includes(
        verificationState
      );
    if (shouldBlockVerification) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          scrollToSection: 'verify',
        },
      });
    } else {
      if (userData?.verificationState === 'REJECTED') {
        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.EditProfile,
        //   eventName: 'Retry Verification Button',
        // });
      } else {
        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.EditProfile,
        //   eventName: 'Verify Profile Button',
        // });
      }
      navigation.navigate('ProfileVerification', {
        screen: 'VerificationTodos',
      });
    }
  };

  const onPressSwipeMemes = () => {
    navigation.navigate('Home', { screen: 'MemeSwipe' });
  };

  const logEvent = (cta_shown: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Empty state opened',
      properties: {
        cta_shown,
      },
    });
  };
  const onPressEditProfile = useCallback(() => {
    logEvent('Edit profile');
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false, openCompletetionModal: true },
    });
  }, [navigation]);

  const onPressUpgrade = useCallback(() => {
    logEvent('Upgrade to premium');
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'ALL',
        isSwipeable: true,
        onSuccess: onPaymentSuccess,
        source: 'Empty Schmoozed You Tab',
      },
    });
  }, [navigation]);

  const renderInfoCardItem = ({ item }: { item: SyEmptySectionEnum }) => {
    return item === 'upgrade' ? (
      <UpgradeNudgeView onPressUpgrade={onPressUpgrade} />
    ) : item === 'edit profile' ? (
      <EditProfileNudgeView
        imageUrl={imageUrl}
        isFemale={isFemale}
        onPressEditProfile={onPressEditProfile}
      />
    ) : item === 'verify yourself' ? (
      <VerifyProfileNudgeView
        imageUrl={imageUrl}
        isFemale={isFemale}
        onPressVerify={onPressVerify}
      />
    ) : (
      <View />
    );
  };

  return (
    <>
      <Show
        when={nudgeCards.length > 0}
        fallback={
          <FallbackEmptyState
            isFemale={isFemale}
            onPressSwipeMemes={onPressSwipeMemes}
          />
        }
      >
        <View style={styles.noMatchesWrapper}>
          <NoProfileYetHeader isFemale={isFemale} />
          <View style={styles.cardWrapper}>
            <Carousel
              ref={carouselRef}
              autoPlay={nudgeCards.length > 1}
              autoPlayInterval={5000}
              data={nudgeCards.slice(0, 3)}
              enabled={nudgeCards.length > 1}
              height={300}
              renderItem={renderInfoCardItem}
              width={Dimensions.get('screen').width - 40}
              onSnapToItem={(index) => setIndex(index)}
            />
            {nudgeCards?.length > 1 && (
              <View style={styles.bulletsWrap}>
                {nudgeCards.map((item, i) => (
                  <View
                    key={item}
                    style={[
                      styles.bullet,
                      {
                        backgroundColor:
                          i != index
                            ? colors.typography.vampireBlack
                            : colors.primary.yaleBlue,
                        opacity: i != index ? 0.2 : 1,
                        width: i != index ? 4 : 6,
                      },
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        </View>
      </Show>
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

const NoProfileYetHeader = ({ isFemale }: SYNoProfileYetProps) => {
  return (
    <View style={styles.topSectionWrap}>
      <LinearGradient
        colors={['#DEEDF7', '#DBEEFC']}
        style={styles.topSectionBg}
      />
      <FastImage
        resizeMode="contain"
        source={require('@assets/images/chat-list-screen/matches.webp')}
        style={styles.matchesIcon}
      />
      <StyledText style={styles.topSectionInfo} variant="b2-m">
        {isFemale
          ? `No profiles yet. You’ll see them when someone Schmooze-es back`
          : `No profiles yet. You’ll see them when someone Schmooze-es you first`}
      </StyledText>
    </View>
  );
};

const VerifyProfileNudgeView = ({
  isFemale,
  imageUrl,
  onPressVerify,
}: SYVerifyProfileNudgeProps) => {
  return (
    <CommonEmptyCard
      button={
        <PrimaryButton
          icon={<VerifyIcon />}
          label="Verify yourself"
          size="md"
          onPress={onPressVerify}
        />
      }
      header={
        <View style={styles.nudgeMaskWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: imageUrl }}
            style={styles.nudgeImageMask}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/verification-empty.webp')}
            style={styles.nudgeImage}
          />
        </View>
      }
      title={
        isFemale
          ? 'Psst...wanna get quality matches? Try verifying your profile. '
          : 'Having a verified profile helps you build trust and get more likes'
      }
    />
  );
};

const EditProfileNudgeView = ({
  isFemale,
  imageUrl,
  onPressEditProfile,
}: SYEditProfileNudgeProps) => {
  return (
    <CommonEmptyCard
      button={
        <PrimaryButton
          icon={<EditIcon color={colors.common.white} size={12} />}
          label="Edit profile"
          size="md"
          onPress={onPressEditProfile}
        />
      }
      header={
        <View style={styles.nudgeMaskWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: imageUrl }}
            style={styles.nudgeImageMask}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/completion-empty.webp')}
            style={styles.nudgeImage}
          />
        </View>
      }
      title={
        isFemale
          ? 'Catch the attention of quality matches! Add more than just photos'
          : 'Complete your profile to boost your match chances'
      }
    />
  );
};

const UpgradeNudgeView = ({ onPressUpgrade }: SYUpgradeNudgeProps) => {
  return (
    <CommonEmptyCard
      title="Want matches faster? Make sure your profile shows up on top with Premium."
      button={
        <PrimaryButton
          icon={<PremiumIcon />}
          label="Upgrade"
          size="md"
          onPress={onPressUpgrade}
        />
      }
      header={
        <FastImage
          resizeMode="contain"
          source={require('@images/schmoozed-you-matches-screen/premium-empty.webp')}
          style={styles.nudgeImage}
        />
      }
    />
  );
};

const FallbackEmptyState = ({
  isFemale,
  onPressSwipeMemes,
}: SYFallbackStateProps) => {
  const isMemeExhausted = useIsMemeExhausted();
  const showSwipeMemes = isFemale && !isMemeExhausted;

  return (
    <View style={styles.fallbackWrap}>
      <FastImage
        resizeMode="contain"
        source={require('@assets/images/chat-list-screen/matches.webp')}
        style={styles.fallbackIcon}
      />
      <Show
        when={showSwipeMemes}
        fallback={
          <View style={{ gap: 4 }}>
            <StyledText style={styles.fallbackTitle} variant="h3">
              Likes you
            </StyledText>
            <StyledText style={styles.fallbackInfo} variant="b2-m">
              when someone Schmooze-es your profile, you’ll find them here
            </StyledText>
          </View>
        }
      >
        <View style={{ gap: 20, alignItems: 'center' }}>
          <View style={{ gap: 8 }}>
            <StyledText style={styles.fallbackMemeSwipeTitle} variant="b1">
              No likes right now
            </StyledText>
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
              style={styles.heartDivider}
            />
          </View>
          <StyledText style={styles.fallbackMemeSwipeInfo} variant="b1-m">
            Keep swiping memes to get a quality match
          </StyledText>
          <PrimaryButton
            label="Swipe memes"
            size="md"
            onPress={onPressSwipeMemes}
          />
        </View>
      </Show>
    </View>
  );
};

const CommonEmptyCard = ({ title, header, button }: SYCommonEmptyProps) => {
  return (
    <View style={styles.emptyCardWrap}>
      {header}
      <View style={styles.emptyCardInside}>
        <StyledText style={styles.emptyCardTitle}>{title}</StyledText>
        {button}
      </View>
    </View>
  );
};

export default NoSchmoozedYouMatchesLayer;
