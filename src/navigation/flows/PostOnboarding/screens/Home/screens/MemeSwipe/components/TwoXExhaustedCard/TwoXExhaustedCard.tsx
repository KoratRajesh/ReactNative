import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { ArrowIcon, BellIcon, StyledText } from '@components';
import { colors } from '@foundation';
import {
  useAppAssets,
  useAuth,
  useDailyLimitExhaustedMutation,
  usePaginatedMemeInsightsQuery,
} from '@hooks';

import styles from './styles';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { NavigationProp, Props } from './types';
import { openNotificationSettings } from '@utils';
import { useNavigation } from '@react-navigation/native';
import useSendNotifyOnLimitsRenewal from '@hooks/userDetails/useNotifyOnLimitsRenewal';

/**
 1. For two_x_memes_activated, we will keep one modal
 2. After purchase [two_x_memes_exhausted], blue wala variant
 3. Common case for exhaustion_with_enough_profiles,exhaustion_with_enough_profiles,user_per_day_exhaustion,exhaustion_prompt_for_purchase
 */

const TwoXExhaustedCard = ({
  isFirstCard,
  exhaustionLimit,
  bucket_name,
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const { mutateAsync } = useSendNotifyOnLimitsRenewal({});
  const { mutateAsync: memeExhaust } = useDailyLimitExhaustedMutation({});

  const { data: assets } = useAppAssets({ select: (data) => data.other });
  const assetMap = useMemo(() => {
    if (!assets)
      return {
        wave: '',
        exhausted: '',
      };
    return {
      wave: assets['two-x-wave'],
      exhausted: assets['two-x-exhausted'],
    };
  }, [assets]);

  const [isNotifyClicked, setIsNotifyClicked] = useState(false);
  const authToken = useAuth((auth) => auth.token);
  const onPressNotify = async () => {
    try {
      const currentStatus = await NotificationManager.getPermissionStatus();
      if (currentStatus === 'GRANTED') {
        await mutateAsync({});
        setIsNotifyClicked(true);
      } else if (authToken && currentStatus === 'NOT_PROMPTED') {
        const status = await NotificationManager.requestPermission();
        await NotificationManager.updatePreferencesOnServer({
          isNotificationEnabled: status === 'GRANTED' ? true : false,
          authToken,
        });
        if (status === 'GRANTED') {
          await mutateAsync({});
          setIsNotifyClicked(true);
        }
      } else {
        openNotificationSettings();
      }
    } catch (error) {
      // Logger.error({ error });
    }
  };

  useEffect(() => {
    if (!isFirstCard) return;
    const todayDate = new Date().toISOString().split('T')[0];
    const eventDate = primitiveStorage.getString(
      MetaInfoStorageKeys.Memes2xExhaustedEventDate
    );
    const isNewDay = todayDate !== eventDate;
    if (isNewDay) {
      memeExhaust({ bucket_name });
      primitiveStorage.set(
        MetaInfoStorageKeys.Memes2xExhaustedEventDate,
        todayDate
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeExhaustion,
        eventName: '2x supply exhausted',
        properties: { exhaustion_limit: exhaustionLimit },
      });
    }
  }, [bucket_name, exhaustionLimit, isFirstCard, memeExhaust]);

  const onTapInsight = () => {
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
      params: {
        source: 'Exhaustion Card',
      },
    });
  };

  return (
    <View style={styles.mainWrapper}>
      <InsightInfo onPress={onTapInsight} />
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/meme-swipe-screen/twox-profile-bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.bottomWrapper}>
          <FastImage
            resizeMode="contain"
            source={{ uri: assetMap.exhausted }}
            style={styles.exhausted}
          />
          <View style={styles.textContainer}>
            <StyledText style={styles.bottomTitle} variant="h2">
              You’ve finished your 2x profiles for today
            </StyledText>
            <StyledText style={styles.metaText} variant="b2-m">
              Swipe more memes at 12AM ⏰
            </StyledText>
          </View>
          <Pressable style={styles.notifyMeWrap} onPress={onPressNotify}>
            <BellIcon
              size={16}
              color={
                isNotifyClicked
                  ? colors.typography.onyx
                  : colors.background.tidalGreen
              }
            />
            <StyledText
              style={{
                color: isNotifyClicked
                  ? colors.typography.onyx
                  : colors.background.tidalGreen,
              }}
            >
              {isNotifyClicked ? `Notified` : `Notify me`}
            </StyledText>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const InsightInfo = ({ onPress }: { onPress: () => void }) => {
  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const lastPage = useMemo(() => {
    return data?.pages?.length ? data.pages[data.pages.length - 1] : undefined;
  }, [data?.pages]);

  const lastInsight = useMemo(() => {
    const insights = lastPage?.insights?.all ?? [];
    return insights.length > 0 ? insights[0] : null;
  }, [lastPage?.insights?.all]);

  if (lastInsight === null) return null;
  return (
    <View>
      <View style={styles.headerWrap} />
      <Pressable style={styles.headerCard} onPress={onPress}>
        <View style={{ gap: 4 }}>
          <View style={styles.headerTitleRow}>
            <FastImage
              source={require('@images/phone-number-screen/doge.webp')}
              style={styles.dogeImage}
            />
            <StyledText style={styles.headerTitle}>PERSONALITY</StyledText>
            <ArrowIcon color={colors.primary.yaleBlue} size={12} />
          </View>
          <View style={styles.headerCardInfo}>
            <StyledText style={{ flex: 1 }}>
              Here’s what Schmooze learned from your meme swipes
            </StyledText>
            <View style={styles.insightGraphicWrap}>
              <View style={styles.insightGraphic} />
              <View style={styles.dummyBgBox}>
                <LinearGradient
                  colors={lastInsight?.gradient ?? ['', '']}
                  style={styles.headerGradient}
                />
                <FastImage
                  resizeMode="contain"
                  source={{ uri: lastInsight?.graphic ?? '' }}
                  style={styles.graphic}
                />
              </View>
            </View>
          </View>
        </View>
      </Pressable>
    </View>
  );
};

export default TwoXExhaustedCard;
