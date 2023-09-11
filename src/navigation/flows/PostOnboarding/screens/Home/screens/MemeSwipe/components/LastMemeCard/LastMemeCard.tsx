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
import { useEffect, useState } from 'react';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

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
};
const LastMemeCard = ({ variant }: Props) => {
  const { data: isMonetizationEnabled } = useFetchInitData({
    select: (data) => data.isMonetizationEnabled,
  });
  const queryClient = useQueryClient();
  const { imageSrc, metaText, title, gradientColors } = MEMEDATA[variant];
  const navigation = useNavigation<NavigationProp>();

  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');

  const onPaymentSuccess = (
    type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '',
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
    if (!!type && !!invoiceTitle) {
      console.log(type, invoiceTitle);
      setIsInvoiceModalVisible(true);
    }
  }, [invoiceTitle, type]);
  return (
    <>
      <CardFrame extraStyles={{ borderWidth: 0 }}>
        <LinearGradient
          colors={gradientColors}
          style={{
            flex: 1,
            paddingTop:
              variant === 'exhaustion_prompt_for_purchase' ||
              variant === 'user_per_day_exhaustion'
                ? 0
                : 32,
          }}
        >
          <View style={styles.contentWrapper}>
            <StyledText
              style={{ color: colors.white, textAlign: 'center' }}
              variant="h3"
            >
              {title}
            </StyledText>
            <FastImage source={imageSrc} style={styles.image} />
            <StyledText style={styles.metaText} variant="b1-m">
              {metaText}
            </StyledText>
          </View>
          <Show
            when={
              variant === 'exhaustion_prompt_for_purchase' ||
              variant === 'user_per_day_exhaustion'
            }
          >
            <View style={styles.button}>
              <BaseButton
                label="Get 2x Memes"
                variant="offWhite"
                onPress={onPressHandler}
              />
            </View>
          </Show>
        </LinearGradient>
      </CardFrame>
      <Modal transparent visible={isInvoiceModalVisible}>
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
