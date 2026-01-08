import { Pressable, View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ICON_MAP, colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  Divider,
  ForwardIcon,
  InfoIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TextButton,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import FastImage, { FastImageProps } from '@d11/react-native-fast-image';
import { useFetchAvailableItems, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useMemo, useRef } from 'react';
import { PurchasableGroupTypes } from '@types';
import { PremiumInfoSheet } from './components';
import { ScrollView } from 'react-native-gesture-handler';

type MetaInfoProps = {
  title: string;
  images: FastImageProps['source'];
};
const metaData: Partial<Record<string, MetaInfoProps>> = {
  SHORTCUT_PROFILE: {
    images: ICON_MAP['SHORTCUT_PROFILE'],
    title: `Shortcut`,
  },
  SUPERLIKE: {
    images: ICON_MAP['SUPERLIKE'],
    title: `Supervibe`,
  },
  SUPERVIBE: {
    images: require('@images/user-profile/SuperlikeCircle.webp'),
    title: `Superlike`,
  },
  COMPLIMENT: {
    images: require('@images/user-profile/compliment-v2.webp'),
    title: `Compliment`,
  },
  TWO_X_MEMES: {
    images: ICON_MAP['TWO_X_MEMES'],
    title: `2x Memes`,
  },
  REMATCH: {
    images: ICON_MAP['REMATCH'],
    title: `Rematch`,
  },
  BOOST_PROFILE: {
    images: ICON_MAP['BOOST_PROFILE'],
    title: `Boost`,
  },
  BOOST_PROFILE_1_DAY: {
    images: ICON_MAP['BOOST_PROFILE'],
    title: `Boost`,
  },
  POKE: {
    images: ICON_MAP['POKE'],
    title: `Poke`,
  },
  READ_RECEIPT: {
    images: ICON_MAP['READ_RECEIPT'],
    title: `Read Receipt`,
  },
  TRAVEL_PASS: {
    images: ICON_MAP['TRAVEL_PASS'],
    title: `Travel Pass`,
  },
  AI_PROFILE_ASSISTANT: {
    images: ICON_MAP['AI_MESSAGE'],
    title: `Ai Photo picker`,
  },
  AI_BIO_ASSISTANT: {
    images: ICON_MAP['AI_MESSAGE'],
    title: `AI for profile`,
  },
  AI_PHOTO_PICKER: {
    images: ICON_MAP['AI_MESSAGE'],
    title: `AI for profile`,
  },
  AI_CALL_SECOND: {
    images: ICON_MAP['AI_CALL_SECOND'],
    title: `AI Call`,
  },
  UNDO_SNOOZE: {
    images: ICON_MAP['UNDO_SNOOZE'],
    title: `Undo Snooze`,
  },
};

const UserPurchaseDetailsScreen = ({ navigation }: Props) => {
  const infoSheetRef = useRef<BottomSheetRef>(null);
  const { data } = useFetchAvailableItems();
  const { data: name } = useUserDetailsQuery({
    select: (state) => state.firstName,
  });

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const logEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PremiumScreen,
      eventName,
    });
  };

  const items = useMemo(() => {
    return data?.premiumDetails.items ?? [];
  }, [data?.premiumDetails.items]);

  const navigateToPreviousScreen = () => {
    logEvent('Back button');
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const navigateToManageSubscriptionScreen = () => {
    logEvent('Manage subscription');
    navigation.navigate('UserPurchaseManage');
  };

  const currentSubscription: PurchasableGroupTypes = 'SUBSCRIPTION_VIP'; //SUBSCRIPTION // SUBSCRIPTION_PLUS
  const screenTitle =
    currentSubscription === 'SUBSCRIPTION_VIP'
      ? 'Premium VIP'
      : currentSubscription === 'SUBSCRIPTION_PLUS'
      ? 'Premium Plus'
      : 'Premium'; //TODO: change this based on the subscription name
  const source =
    currentSubscription === 'SUBSCRIPTION_VIP'
      ? ICON_MAP['SUBSCRIPTION_VIP']
      : currentSubscription === 'SUBSCRIPTION_PLUS'
      ? ICON_MAP['SUBSCRIPTION_PLUS']
      : ICON_MAP['SUBSCRIPTION'];
  // Active till: 3rd Sep 2025

  const infoTipText =
    currentSubscription === 'SUBSCRIPTION_VIP'
      ? 'Unused Supervibes, compliments, boost, 2x memes, pokes, read receipt expire at the end of every week or day'
      : currentSubscription === 'SUBSCRIPTION_PLUS'
      ? 'Unused Supervibes, compliments, boost expire at the end of every week'
      : 'Unused Supervibes and compliments expire at the end of every week';

  const onPressInfo = () => {
    infoSheetRef.current?.present();
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.titleWrapper}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText variant="h2-pro">{screenTitle}</OutlinedText>
        </View>
        <ScrollView
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.cardWrapper}>
            <View style={styles.cardHeader}>
              <FastImage
                resizeMode="contain"
                source={require('@images/common/spark.webp')}
                style={styles.leftSpark}
              />
              <FastImage
                resizeMode="contain"
                source={source}
                style={styles.topIcon}
              />
              <FastImage
                resizeMode="contain"
                source={require('@images/common/spark.webp')}
                style={styles.rightSpark}
              />
            </View>
            <View style={styles.headerInfoWrap}>
              <View style={styles.headerTextView}>
                <StyledText variant="h4">Hey {name}</StyledText>
                <StyledText style={styles.text} variant="b1-m">
                  Here are the details of your{' '}
                  {data?.premiumDetails?.subscriptionName} Premium subscription
                </StyledText>
              </View>
              <View style={styles.activeTillWrapper}>
                <StyledText style={styles.activeTill} variant="b2-m">
                  {`Active till: ${data?.premiumDetails?.subscriptionEndDate}`}
                </StyledText>
              </View>
            </View>
            <Divider color={colors.divider.dividerWhiteDiv} />
            <StyledText style={styles.includes} variant="b2-m">
              {`${screenTitle} includes`}
            </StyledText>
            <View style={styles.cardDetails}>
              {items.length > 0 && (
                <View style={styles.consumableWrapper}>
                  {items.map((item) => {
                    const meta = metaData[item.name];
                    const itemLimitText =
                      item.itemLimit === 999999
                        ? 'Unlimited'
                        : item.itemLimit + ' per week';
                    return (
                      <View key={item.name} style={styles.consumableCard}>
                        <FastImage
                          resizeMode="contain"
                          source={meta?.images}
                          style={styles.icon}
                        />
                        <View style={styles.textWrapper}>
                          <StyledText style={styles.titleText} variant="b2-b">
                            {meta?.title ?? item.name}
                          </StyledText>
                          <StyledText
                            style={styles.itemLimitText}
                            variant="b2-m"
                          >
                            {itemLimitText}
                          </StyledText>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
            <View style={styles.buttonWrapper}>
              <TextButton
                colorScheme="blue"
                icon={<ForwardIcon color={colors.primary.yaleBlue} size={14} />}
                label="Manage subscription"
                size="md"
                onPress={() => navigateToManageSubscriptionScreen()}
              />
            </View>
          </View>
          <Pressable style={styles.tipWrapper} onPress={onPressInfo}>
            <View style={styles.infoIcon}>
              <InfoIcon color={colors.typography.onyx} size={16} />
            </View>
            <StyledText style={styles.tooltipText} variant="c1-m">
              {infoTipText}
            </StyledText>
          </Pressable>
        </ScrollView>
      </View>
      <BottomSheet ref={infoSheetRef}>
        <PremiumInfoSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default UserPurchaseDetailsScreen;
