import { Pressable, View } from 'react-native';
import {
  ArrowDivider,
  CircularTimer,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import { dimensions, INTERESTS_ICON_MAP, PREMIUM_NAME_TAG } from '@foundation';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { useInterventionQueue, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const TIMER_SECONDS = 5;

const daysInfoBgColors = [
  '#000000',
  '#000000',
  '#050C10',
  '#062437',
  '#050B0E',
  '#000000',
  '#000000',
] as const;

const SUBSCRIPTION_PLUS = ['#D6DEFF', '#728ADB'] as const;
const SUBSCRIPTION_VIP = ['#D6DEFF', '#AC86E9'] as const;

const PremiumNudgeScreen = ({ navigation, route }: Props) => {
  const { subtype, modal_meta } = route.params.data;
  const groupType = modal_meta?.other_meta?.group_type ?? 'SUBSCRIPTION_VIP';
  const title = modal_meta?.title ?? '';
  const subTitle = modal_meta?.body_1 ?? '';
  const footerInfo = modal_meta?.body_2 ?? '';
  const otherInfo = modal_meta?.body_3;
  const no_of_days = modal_meta?.other_meta?.num_days;
  const no_of_matches = modal_meta?.other_meta?.num_matches;
  const no_of_chatrooms = modal_meta?.other_meta?.chats_vibed;
  const total_chatrooms = modal_meta?.other_meta?.total_chatrooms;
  const stats = useMemo(
    () => modal_meta?.other_meta?.stats,
    [modal_meta?.other_meta?.stats]
  );
  const hopium_score = modal_meta?.other_meta?.hopium_score;
  const product_previously_bought = useMemo(
    () => modal_meta?.other_meta?.features_used,
    [modal_meta?.other_meta?.features_used]
  );

  const buttonBgGradient =
    groupType === 'SUBSCRIPTION_PLUS' ? SUBSCRIPTION_PLUS : SUBSCRIPTION_VIP;
  const buttonIcon =
    groupType === 'SUBSCRIPTION_PLUS'
      ? PREMIUM_NAME_TAG.PRO
      : PREMIUM_NAME_TAG.MAX;

  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top ?? 0, dimensions[14]) };

  const { data: userDetais } = useUserDetailsQuery();
  const userPhotoUrl = userDetais?.userMedia?.[0]?.photoUrl ?? '';
  const firstName = userDetais?.firstName ?? '';
  const userName = `Hi ${firstName}!`;

  const { processNextIntervention } = useInterventionQueue();
  const isCloseEnable = useRef(false);

  const onClose = () => {
    navigation.goBack();
  };

  const onTimeout = () => {
    isCloseEnable.current = true;
  };

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', (e) => {
      processNextIntervention();
      if (!isCloseEnable.current) {
        e.preventDefault();
      }
    });

    return navListener;
  }, [navigation, processNextIntervention]);

  const logEvent = useCallback(
    (eventName: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.SubscriptionTierNudge,
        eventName,
        properties: {
          nudge_type: groupType,
          user_type: subtype,
          ...(no_of_matches != null && { no_of_matches }),
          ...(no_of_days != null && { no_of_days }),
          ...(hopium_score != null && { hopium_score }),
          ...(no_of_chatrooms != null && { no_of_chatrooms }),
          ...(total_chatrooms != null && { total_chatrooms }),
          ...(product_previously_bought != null && {
            product_previously_bought,
          }),
          // screen_ab_exp_variant
          // screen_ab_product_variant
        },
      });
    },
    [
      groupType,
      hopium_score,
      no_of_chatrooms,
      no_of_days,
      no_of_matches,
      product_previously_bought,
      subtype,
      total_chatrooms,
    ]
  );

  const onGetPremium = () => {
    logEvent('Clicked');
    isCloseEnable.current = true;
    navigation.replace('Monetization', {
      screen: 'PremiumTiers',
      params: { groupType, source: 'Subscription Tier Nudge' },
    });
  };

  const firstTimeRef = useRef(true);
  useEffect(() => {
    if (firstTimeRef.current) {
      logEvent('Appeared');
      firstTimeRef.current = false;
    }
  }, [logEvent]);

  return (
    <ScreenFrame screenName="PremiumNudgeScreen">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#000000', '#000000', '#051114', '#061C22', '#072027']}
          locations={[0, 0.56, 0.62, 0.84, 1]}
          style={styles.bgOverlay}
        />
        <View style={[styles.headerWrap, wrapperStyle]}>
          <View style={styles.timerWrap}>
            <CircularTimer
              crossStrokeWidth={1.2}
              seconds={TIMER_SECONDS}
              onClose={onClose}
              onTimeout={onTimeout}
            />
          </View>
        </View>
        <View style={styles.insideWrap}>
          <View style={styles.topWrap}>
            <FastImage
              resizeMode="cover"
              source={require('@images/monetization/header-mountain.webp')}
              style={styles.image}
            />
            <View style={styles.userPhotoWrap}>
              <FastImage
                source={{ uri: userPhotoUrl }}
                style={styles.userPhoto}
              />
              <StyledText style={styles.whiteText} variant="h1">
                {userName}
              </StyledText>
            </View>
          </View>
          <View style={styles.infoWrap}>
            <View style={styles.infoViewWrap}>
              <LinearGradient
                colors={['#000000', '#0B2E45', '#104363']}
                style={styles.borderGradient}
              />
              <View style={styles.infoView}>
                <View style={styles.daysInfoWrap}>
                  <LinearGradient
                    colors={daysInfoBgColors}
                    end={{ x: 1, y: 0 }}
                    locations={[0, 0.04, 0.25, 0.5, 0.75, 0.96, 1]}
                    start={{ x: 0, y: 0 }}
                    style={styles.bgOverlay}
                  />
                  <StyledText style={styles.daysInfoText} variant="c1-m">
                    {title}
                  </StyledText>
                </View>
                <StyledText style={styles.sinceText} variant="b1">
                  {subTitle}
                </StyledText>
                {stats ? (
                  <View style={styles.matchesInfoWrap}>
                    {stats.map((stat, index) => (
                      <View key={stat.label} style={styles.matchInfoItem}>
                        <View>
                          <StyledText style={styles.green9Text} variant="h2">
                            {stat.value} {stat.label}
                          </StyledText>
                          <StyledText style={styles.grayText} variant="b2-m">
                            {stat.suffix}
                          </StyledText>
                        </View>
                        {index < stats.length - 1 && (
                          <ArrowDivider width={172} />
                        )}
                      </View>
                    ))}
                  </View>
                ) : null}
                {otherInfo ? (
                  <View style={styles.otherInfoWrap}>
                    <ArrowDivider width={172} />
                    <StyledText style={styles.sinceText} variant="b1">
                      {otherInfo}
                    </StyledText>
                  </View>
                ) : null}
              </View>
            </View>
            <FastImage
              source={{ uri: INTERESTS_ICON_MAP.excitedDoge }}
              style={styles.exicitedDoge}
            />
          </View>
        </View>
        <View style={styles.bottomContainer}>
          <FastImage
            resizeMode="contain"
            source={require('@images/monetization/products-row.webp')}
            style={styles.productsRow}
          />
          <StyledText style={styles.arcticBlue} variant="b-ultra">
            {footerInfo}
          </StyledText>
          <Pressable style={styles.carouselItem} onPress={onGetPremium}>
            <LinearGradient
              colors={buttonBgGradient}
              style={styles.bgOverlay}
            />
            <OutlinedText variant="h3-i">Get Premium</OutlinedText>
            <FastImage
              resizeMode="contain"
              style={styles.headerIcon}
              source={{
                uri: buttonIcon,
              }}
            />
          </Pressable>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PremiumNudgeScreen;
