import CardFrame from '../CardFrame';
import { LinearGradient } from 'expo-linear-gradient';
import { BaseButton, Show, StyledText } from '@components';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import { Modal, View } from 'react-native';
import styles from './styles';
import type { Props, NavigationProp } from './types';
import { useNavigation } from '@react-navigation/native';
import { useFetchInitData } from '@hooks';
import { useEffect, useRef, useState } from 'react';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { PurchasableGroupTypes } from '@types';
const showCTAButton = [
  'exhaustion_prompt_for_purchase',
  'user_per_day_exhaustion',
  'exhaustion_with_enough_profiles',
  'exhaustion_without_profiles',
];
const MEMEDATA = {
  user_per_day_exhaustion: {
    title: "You're out of memes for today!",
    metaText: `You can swipe memes at 12 AM ⏰ again. Or double your meme supply and see 2x memes from today!`,
    imageSrc: require('@images/user-profile/2xMeme.webp'),
    gradientColors: ['#010302', '#0B2D2A', '#1E7B72'],
  },
  exhaustion_prompt_for_purchase: {
    title: "You're out of memes for today!",
    metaText: `You can swipe memes at 12 AM ⏰ again. Or double your meme supply and see 2x memes from today!`,
    imageSrc: require('@images/user-profile/2xMeme.webp'),
    gradientColors: ['#010302', '#0B2D2A', '#1E7B72'],
  },
  two_x_memes_activated: {
    title: 'You’re on the 2x memes now!',
    metaText: `You’re out of free memes and your plan is activated now, swipe & enjoy✨`,
    imageSrc: require('@images/meme-swipe-screen/ticket.webp'),
    gradientColors: ['#7195AE', '#246996'],
  },
  two_x_memes_exhausted: {
    title: 'You’re out of memes for today!',
    metaText: `You’re out of 2x memes for the day. Swipe more memes at 12 AM ⏰`,
    imageSrc: require('@images/meme-swipe-screen/emptyMemes.webp'),
    gradientColors: ['#000000', '#102E41', '#246996'],
  },
  exhaustion_without_profiles: {
    title: "You're out of memes for today!",
    metaText: `You can swipe memes at 12 AM ⏰ again. Or double your meme supply and see 2x memes from today!`,
    imageSrc: require('@images/user-profile/2xMeme.webp'),
    gradientColors: ['#010302', '#0B2D2A', '#1E7B72'],
  },
  exhaustion_with_enough_profiles: {
    title: 'You can swipe memes and see more profiles after 12 AM ⏰ again',
    metaText: `You have finished swiping your supply of memes for the day`,
    imageSrc: require('@images/user-profile/2xMeme.webp'),
    gradientColors: ['#010302', '#0B2D2A', '#1E7B72'],
  },
};
const LastMemeCard = ({ variant }: Props) => {
  const { data: isMonetizationEnabled } = useFetchInitData({
    select: (data) => data.isMonetizationEnabled,
  });
  const queryClient = useQueryClient();
  const { imageSrc, metaText, title, gradientColors } = MEMEDATA[variant];
  const navigation = useNavigation<NavigationProp>();
  const firstTimeRef = useRef(false);

  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
    setIsInvoiceModalVisible(true);
    queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.SwipeableMemes(),
    });
  };

  const onPressHandler = () => {
    if (!isMonetizationEnabled) {
      //
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Get 2x memes',
        properties: { variant },
      });
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'TWO_X_MEMES',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
        },
      });
    }
  };

  useEffect(() => {
    if (!firstTimeRef.current) {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.FeedScreen,
      //   eventName: 'Exhaustion Popup',
      //   properties: { variant },
      // });
      firstTimeRef.current = true;
    }
    if (!!type && !!invoiceTitle) {
      setIsInvoiceModalVisible(true);
    }
  }, [invoiceTitle, type, variant]);
  return (
    <>
      <CardFrame extraStyles={{ borderWidth: 0 }}>
        <LinearGradient
          colors={gradientColors}
          style={{
            flex: 1,
            paddingTop: showCTAButton.includes(variant) ? 0 : 32,
          }}
        >
          <View style={styles.contentWrapper}>
            <FastImage source={imageSrc} style={styles.image} />
            <View style={styles.textContainer}>
              <StyledText
                variant="h3"
                style={{
                  color: colors.common.white,
                  textAlign: 'center',
                }}
              >
                {title}
              </StyledText>
              <StyledText style={styles.metaText} variant="b1-m">
                {metaText}
              </StyledText>
            </View>
            <Show when={showCTAButton.includes(variant)}>
              <BaseButton
                variant="offWhite"
                label={
                  variant === 'exhaustion_with_enough_profiles'
                    ? 'See more profiles today'
                    : 'Get 2x Memes'
                }
                onPress={onPressHandler}
              />
            </Show>
          </View>
        </LinearGradient>
      </CardFrame>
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

export default LastMemeCard;
