import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { PrimaryButton, StyledText, UnlockIcon } from '@components';
import { colors } from '@foundation';
import CardFrame from '../CardFrame';
import { NavigationProp, Props } from './types';
import styles from './styles';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { Blurhash } from 'react-native-blurhash';
import { MatchProfile } from '@api/v3/matches/types';
import { useNavigation } from '@react-navigation/native';
import { useTwoXMemePendingMatches, useUserDetailsQuery } from '@hooks';
import { getAge, QueryKeyGenerator } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedRunningGradientBorder from './AnimatedBorder';
import { AnalyticsManager, EventEnum } from '@managers';
import { PurchasableGroupTypes } from '@types';
import { TwoxProfilePurchaseSuccessModal } from '@navigation/flows/PostOnboarding/screens/MatchRec/components';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const screenWidth = Dimensions.get('screen').width;

const gradientColors = [
  'rgba(0, 0, 0, 0.8)',
  'rgba(0, 0, 0, 0.5)',
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0)',
] as const;

const TwoXProfilesCard = ({ isFirstCard, exhaustionLimit }: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const ref = useRef<ICarouselInstance>(null);
  const { data: pendingMatchList = [] } = useTwoXMemePendingMatches({
    select: (data) => data.pendingMatchList,
  });

  const initialAutoScroll = useRef(false);
  useEffect(() => {
    if (!isFirstCard) return;
    const todayDate = new Date().toISOString().split('T')[0];
    const eventDate = primitiveStorage.getString(
      MetaInfoStorageKeys.Memes2xProfileExhaustedEventDate
    );
    const isNewDay = todayDate !== eventDate;
    if (isNewDay) {
      primitiveStorage.set(
        MetaInfoStorageKeys.Memes2xProfileExhaustedEventDate,
        todayDate
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeExhaustion,
        eventName: 'Get 2x profiles v2 card appeared',
        properties: {
          enough_profiles: true,
          cta_variant: 'Get 2x profiles',
          ...(exhaustionLimit && { exhaustion_limit: exhaustionLimit }),
        },
      });
    }
  }, [exhaustionLimit, isFirstCard]);

  useEffect(() => {
    if (!isFirstCard || initialAutoScroll.current) return;
    const timeout = setTimeout(() => {
      if (pendingMatchList.length > 0 && currentIndex === 0) {
        ref.current?.next();
        initialAutoScroll.current = true;
      }
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
  }, [currentIndex, isFirstCard, pendingMatchList.length]);

  const onPressUnlockMoreProfiles = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeExhaustion,
      eventName: 'Clicked Get 2x profiles CTA on v2 card',
      properties: exhaustionLimit ? { exhaustion_limit: exhaustionLimit } : {},
    });
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'TWO_X_MEMES',
        isSwipeable: false,
        onSuccess: onPaymentSuccess,
        source: 'TwoX Profiles Card',
      },
    });
  };

  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const queryClient = useQueryClient();

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string,
    didBuyAnything: boolean
  ) => {
    if (didBuyAnything) {
      setType(type);
      setInvoiceTitle(label);
      setIsInvoiceModalVisible(true);
      queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.SwipeableMemes(),
      });
    }
  };

  const { data: userDetails } = useUserDetailsQuery({});
  const logEventProfileOpen = (item: MatchProfile) => {
    const ptofile = item?.otherUserProfile;
    AnalyticsManager.logEvent({
      eventType: EventEnum.Get2xProfilesV2,
      eventName: 'Opened profile',
      properties: {
        myUserId: userDetails?.userId ?? -1,
        myGender: userDetails?.gender ?? '',
        otherUserId: ptofile?.userId ?? -1,
        otherUserGender: ptofile?.gender ?? '',
        profile_completion: ptofile?.profileCompletionPercentage ?? 0,
        profile_verified: ptofile?.isProfileVerified,
        photo_count: ptofile?.userMedia?.length ?? 0,
        prompt_count: ptofile?.bioPromptResponses?.length ?? 0,
        profile_likeness: ptofile?.likeabilityPercentage ?? 0,
        reactions_on_profile: ptofile?.matchActionOnUserCount ?? 0,
        is_popular_profile:
          ptofile?.popularProfileMeta?.isPopularProfile ?? false,
        ...(exhaustionLimit && { exhaustion_limit: exhaustionLimit }),
      },
    });
  };

  const changeIndex = () => {
    setTimeout(() => {
      ref.current?.next();
    }, 500);
  };

  const onTapProfile = (item: MatchProfile) => {
    logEventProfileOpen(item);
    const userId = item?.otherUserProfile?.userId ?? 0;
    const parent = 'meme-swipe';
    navigation.navigate('MatchSuggestion', {
      type: 'pending',
      parent,
      exhaustionProfileId: userId,
      onPressSnooze: changeIndex,
    });
  };

  const renderTile = ({
    item,
    index,
  }: {
    item: MatchProfile;
    index: number;
  }) => {
    const profile = item?.otherUserProfile;
    const url = profile?.userMedia[0]?.photoUrl ?? '';
    const name = profile?.firstName ?? '';
    const age = getAge(new Date(profile?.dob)) ?? 0;
    const blurHash = profile?.userMedia[0]?.contentBlurhash ?? '';

    const onTap = () => {
      onTapProfile(item);
    };

    return (
      <AnimatedRunningGradientBorder
        isAnimated={index === currentIndex && isFirstCard}
        style={styles.frameWrap}
      >
        <Pressable style={styles.cardWrap} onPress={onTap}>
          <Blurhash blurhash={blurHash} style={StyleSheet.absoluteFillObject} />
          <FastImage
            resizeMode="cover"
            source={{ uri: url }}
            style={StyleSheet.absoluteFillObject}
          />
          <LinearGradient
            colors={gradientColors}
            locations={[0, 0.1, 0.22, 1]}
            style={styles.gradient}
          />
          <StyledText
            style={{
              position: 'absolute',
              left: 14,
              bottom: 14,
              color: colors.typography.tDisabled,
            }}
          >{`${name}, ${age}`}</StyledText>
        </Pressable>
      </AnimatedRunningGradientBorder>
    );
  };

  const prevIndexRef = useRef(-1);
  const onProgressChange = (_, absoluteProgress: number) => {
    const rawIndex = ref.current?.getCurrentIndex?.();
    if (rawIndex === undefined || pendingMatchList.length === 0) return;
    const currentIndex = rawIndex % pendingMatchList.length;
    if (
      absoluteProgress > 0.5 &&
      currentIndex !== undefined &&
      currentIndex !== prevIndexRef.current
    ) {
      prevIndexRef.current = currentIndex;
      setCurrentIndex(currentIndex);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <>
      <CardFrame extraStyles={{ borderWidth: 0 }}>
        <FastImage
          source={require('@images/meme-swipe-screen/twox-profile-bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.wrapper}>
          <View style={styles.insideWrap}>
            <Carousel
              ref={ref}
              loop
              pagingEnabled
              data={pendingMatchList}
              defaultIndex={currentIndex}
              mode="parallax"
              renderItem={renderTile}
              vertical={false}
              width={screenWidth}
              modeConfig={{
                parallaxScrollingScale: 0.94,
                parallaxAdjacentItemScale: 0.74,
                parallaxScrollingOffset: Platform.OS === 'ios' ? 154 : 136,
              }}
              onProgressChange={onProgressChange}
            />
          </View>
          <View style={styles.bottomInfo}>
            <View style={{ gap: 12 }}>
              <StyledText style={styles.titleText} variant="h3">
                You’re out of profiles for today
              </StyledText>
              <StyledText style={styles.infoText} variant="b2-m">
                We’ve got more people that match your energy. See them today
                with 2x profiles.
              </StyledText>
            </View>
            <PrimaryButton
              icon={<UnlockIcon color={colors.common.white} size={16} />}
              label={'Get 2x profiles'}
              onPress={onPressUnlockMoreProfiles}
            />
          </View>
        </View>
      </CardFrame>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isInvoiceModalVisible}
      >
        {type === 'TWO_X_MEMES' ? (
          <TwoxProfilePurchaseSuccessModal
            onDismiss={() => setIsInvoiceModalVisible(false)}
          />
        ) : (
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        )}
      </Modal>
    </>
  );
};

export default TwoXProfilesCard;
