import { PrimaryButton, Show, StyledText } from '@components';
import {
  useFetchAvailableItems,
  useIsMemeExhausted,
  useShortcutConfigInfo,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  LayoutChangeEvent,
  Pressable,
  View,
} from 'react-native';
import { SYFallbackStateProps, SyEmptySectionEnum } from './types';

import FastImage from '@d11/react-native-fast-image';
import { useToPokeProfiles } from '@hooks/poke';
import { LinearGradient } from 'expo-linear-gradient';
import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import { ToPoke } from '../PokeSection';
import SYEmptyBoostCard from '../SYEmptyBoostCard';
import styles from './styles';

/*const disablePressStates = new Set([
  'UNDER_REVIEW',
  'UNDER_REVIEW__FACE_NOT_MATCH',
  'UNDER_REVIEW__POSE_NOT_MATCH',
  'VERIFIED',
]);*/

const NoSchmoozedYouMatchesLayer = () => {
  const [
    animatedBottomSheetWrapperHeight,
    setAnimatedBottomSheetWrapperHeight,
  ] = useState(0);
  const [fallbackViewWrapperHeight, setFallbackViewWrapperHeight] = useState(0);
  const { data: pokeProfilesData, isLoading } = useToPokeProfiles();
  const { isShortcutMatchAvailable } = useShortcutConfigInfo();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  const { data: userData } = useUserDetailsQuery();
  const { data: hasPremium = false } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });

  const { data: availableItems } = useFetchAvailableItems({});

  const [pokeProfilesAvailable, setPokeProfilesAvailable] = useState(false);
  const translateY = useRef(
    new Animated.Value(Dimensions.get('window').height)
  ).current;
  const carouselTransaltionY = useRef(new Animated.Value(0)).current;
  const isProfileComplete = useMemo(() => {
    return (userData?.profileCompletionPercentage ?? 0) == 100;
  }, [userData?.profileCompletionPercentage]);

  const isProfileVerified = useMemo(() => {
    return userData?.isProfileVerified ?? false;
  }, [userData?.isProfileVerified]);

  const isFemale = useMemo(() => {
    return userData?.gender === 'Female';
  }, [userData?.gender]);

  const [nudgeCards, setNudgeCards] = useState<SyEmptySectionEnum[]>([]);
  const isConditionsChecked = useRef(false);

  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  useEffect(() => {
    if (pokeProfiles?.length && !isLoading) {
      setPokeProfilesAvailable(true);
    }
  }, [pokeProfiles, isLoading]);
  useEffect(() => {
    if (pokeProfilesAvailable) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        /*Animated.timing(carouselTransaltionY, {
          toValue: (Dimensions.get('window').height / 3.5) * -1,
          duration: 500,
          useNativeDriver: true,
        }),*/
      ]).start();
    }
  }, [translateY, carouselTransaltionY, pokeProfilesAvailable]);
  /*const hidePokeProfiles = useCallback(()=>{
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: Dimensions.get('window').height,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(carouselTransaltionY,{
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      })
    ])
    .start(()=>{
      setPokeProfilesAvailable(false)
    });
  },[carouselTransaltionY, translateY])*/

  useEffect(() => {
    const cards: SyEmptySectionEnum[] = [];
    if (!pokeProfiles?.length) {
      if (isFemale) {
        if (!isProfileComplete) cards.push('edit profile');
        if (!isProfileVerified) cards.push('verify yourself');
      } else {
        if (
          (availableItems?.itemsAllocated.shortcutProfile ?? 0) > 0 &&
          (availableItems?.itemsAvailable.shortcutProfile ?? 0) == 0 &&
          isShortcutMatchAvailable
        )
          cards.push('shortcut');
        if (!hasPremium) cards.push('upgrade');
        if (!isProfileVerified) cards.push('verify yourself');
        if (!isProfileComplete) cards.push('edit profile');
      }
      setNudgeCards(cards.slice(0, 3));
      isConditionsChecked.current = true;
    }
  }, [
    availableItems?.itemsAllocated.shortcutProfile,
    availableItems?.itemsAvailable.shortcutProfile,
    hasPremium,
    isFemale,
    isProfileComplete,
    isProfileVerified,
    isShortcutMatchAvailable,
    pokeProfiles?.length,
  ]);

  const onPressSwipeMemes = () => {
    logActionEvent('Swipe memes');
    navigation.navigate('Home', { screen: 'MemeSwipe' });
  };

  const onPressBoost = () => {
    logActionEvent('Boost profile v2 Card');
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: {
        openBoostProfile: true,
      },
    });
  };

  const logActionEvent = (
    eventName: string,
    properties?: Record<string, unknown>
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: eventName,
      properties: properties,
    });
  };

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (!pokeProfilesAvailable) {
        return;
      }
      const finalHeight = event.nativeEvent.layout.height;
      if (animatedBottomSheetWrapperHeight === finalHeight) {
        return;
      }
      setAnimatedBottomSheetWrapperHeight(finalHeight);
    },
    [animatedBottomSheetWrapperHeight, pokeProfilesAvailable]
  );
  const onLayoutWrapper = useCallback(
    (event: LayoutChangeEvent) => {
      if (!pokeProfilesAvailable) {
        return;
      }
      const finalHeight = event.nativeEvent.layout.height;
      if (fallbackViewWrapperHeight === finalHeight) {
        return;
      }
      setFallbackViewWrapperHeight(finalHeight);
    },
    [fallbackViewWrapperHeight, pokeProfilesAvailable]
  );
  return (
    <>
      <Show
        when={nudgeCards.length > 0 && !pokeProfiles?.length}
        fallback={
          <View style={{ flex: 1 }} onLayout={onLayoutWrapper}>
            <Animated.View
              style={[
                styles.cardWrapper,
                pokeProfilesAvailable &&
                animatedBottomSheetWrapperHeight &&
                fallbackViewWrapperHeight
                  ? {
                      maxHeight:
                        fallbackViewWrapperHeight -
                        animatedBottomSheetWrapperHeight,
                      alignSelf: 'center',
                    }
                  : {},
              ]}
            >
              <FallbackEmptyState
                isConditionsChecked={isConditionsChecked.current}
                isFemale={isFemale}
                pokeProfilesAvailable={pokeProfilesAvailable}
                onPressSwipeMemes={onPressSwipeMemes}
              />
            </Animated.View>
            {!!pokeProfilesAvailable && (
              <Animated.View
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  transform: [{ translateY }],
                }}
                onLayout={onLayout}
              >
                <Pressable
                  style={{
                    flex: 1,
                    alignItems: 'flex-end',
                    zIndex: -1,
                  }}
                >
                  <Pressable>
                    <ToPoke />
                  </Pressable>
                </Pressable>
              </Animated.View>
            )}
          </View>
        }
      >
        <View style={styles.noMatchesWrapper}>
          <NoProfileYetHeader />
          <SYEmptyBoostCard onPressBoost={onPressBoost} />
          {/* <Animated.View style={styles.cardWrapper}>
            <Carousel
              ref={carouselRef}
              autoPlay={nudgeCards.length > 1}
              autoPlayInterval={5000}
              data={nudgeCards}
              enabled={nudgeCards.length > 1}
              height={320}
              renderItem={renderInfoCardItem}
              width={Dimensions.get('screen').width}
              containerStyle={{
                alignContent: 'center',
                justifyContent: 'center',
                alignItems: 'center',
              }}
              onProgressChange={onProgressChange}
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
                          i === index
                            ? colors.primary.yaleBlue
                            : colors.typography.vampireBlack,
                        opacity: i === index ? 1 : 0.2,
                        width: i === index ? 6 : 4,
                      },
                    ]}
                  />
                ))}
              </View>
            )}
          </Animated.View> */}
        </View>
      </Show>
      {/* <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal> */}
    </>
  );
};

const NoProfileYetHeader = () => {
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
        No likes yet. You’ll see them when someone Schmooze-es you first
      </StyledText>
    </View>
  );
};

/*const VerifyProfileNudgeView = ({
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
          onPress={() => onPressVerify('button')}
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
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressVerify('graphic')}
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
          onPress={() => onPressEditProfile('button')}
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
            source={require('@images/schmoozed-you-matches-screen/edit-profile-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressEditProfile('graphic')}
          />
        </View>
      }
      title={
        isFemale
          ? 'Catch the attention of quality matches! Add more than just photos.'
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
          onPress={() => onPressUpgrade('button')}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/premium-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressUpgrade('graphic')}
          />
        </View>
      }
    />
  );
};

const NoShortcutCard = ({
  onPressShortcut,
}: {
  onPressShortcut: () => void;
}) => {
  return (
    <CommonEmptyCard
      title="Your vibe match could be in the next Shortcut batch"
      button={
        <PrimaryButton
          label="Get Shortcut"
          size="md"
          icon={
            <FastImage
              source={require('@images/common/shortcut-white.webp')}
              style={{
                width: 16,
                height: 16,
              }}
            />
          }
          onPress={onPressShortcut}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/shortcut-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable style={styles.overlayButton} onPress={onPressShortcut} />
        </View>
      }
    />
  );
};*/

const FallbackEmptyState = ({
  isFemale,
  onPressSwipeMemes,
  isConditionsChecked,
  pokeProfilesAvailable,
}: SYFallbackStateProps) => {
  const isMemeExhausted = useIsMemeExhausted();
  const showSwipeMemes = isFemale && !isMemeExhausted && !pokeProfilesAvailable;

  useEffect(() => {
    if (isConditionsChecked) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Empty state opened',
        properties: {
          cta_shown: showSwipeMemes ? 'Swipe memes' : 'none',
        },
      });
    }
  }, [showSwipeMemes, isConditionsChecked]);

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
          <View style={{ gap: 8 }}>
            <StyledText style={styles.fallbackTitle} variant="b1">
              No likes yet
            </StyledText>
            <StyledText style={styles.fallbackInfo} variant="b2-m">
              When someone Schmooze-es your profile, you’ll find them here
            </StyledText>
          </View>
        }
      >
        <View style={{ gap: 16, alignItems: 'center' }}>
          <StyledText style={styles.fallbackMemeSwipeTitle} variant="b1">
            No likes yet
          </StyledText>
          <FastImage
            resizeMode="contain"
            source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
            style={styles.heartDivider}
          />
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

/*const CommonEmptyCard = ({ title, header, button }: SYCommonEmptyProps) => {
  return (
    <View style={styles.emptyCardWrap}>
      {header}
      <View style={styles.emptyCardInside}>
        <View
          style={{
            // flex: 1,
            justifyContent: 'center',
          }}
        >
          <StyledText style={styles.emptyCardTitle}>{title}</StyledText>
        </View>
        {button}
      </View>
    </View>
  );
};*/

export default NoSchmoozedYouMatchesLayer;
