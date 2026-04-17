import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { StyledText, ArrowIcon } from '@components';
import styles from './styles';
import { useEffect, useRef, useState, useMemo } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { colors } from '@foundation';
import { NavigationProp, Props } from './types';
import { useNavigation } from '@react-navigation/native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import {
  useDailyLimitExhaustedMutation,
  usePaginatedMemeInsightsQuery,
} from '@hooks';

const MemeExhaustionShortcutCard = ({
  isFirstCard,
  exhaustionLimit,
  bucket_name,
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const lottieRef = useRef<AnimatedLottieView>(null);
  const [isSecondPlay, setIsSecondPlay] = useState(false);
  const { mutateAsync: memeExhaust } = useDailyLimitExhaustedMutation({});

  useEffect(() => {
    if (isFirstCard) {
      lottieRef.current?.play();
    }
  }, [isFirstCard]);

  useEffect(() => {
    if (!isFirstCard) return;
    const todayDate = new Date().toISOString().split('T')[0];
    const eventDate = primitiveStorage.getString(
      MetaInfoStorageKeys.Memes2xExhaustedShortcutDate
    );
    const isNewDay = todayDate !== eventDate;
    if (isNewDay) {
      memeExhaust({ bucket_name });
      primitiveStorage.set(
        MetaInfoStorageKeys.Memes2xExhaustedShortcutDate,
        todayDate
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.Shortcut,
        eventName: '2x exhaust appear',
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
  const onTapBuyShortcut = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Exhaust buy CTA',
      properties: { exhaustion_limit: exhaustionLimit },
    });
    navigation.navigate('Home', {
      screen: 'Shortcut',
      params: {},
    });
  };

  return (
    <View style={styles.mainWrapper}>
      <InsightInfo onPress={onTapInsight} />
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/shortcut/shortcut-nudge-bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.contentWrapper}>
          <AnimatedLottieView
            ref={lottieRef}
            cacheComposition
            loop={false}
            source={require('@lottie/shortcut/shortcut-meme-card.json')}
            style={styles.lottie}
            onAnimationFinish={() => {
              if (!isSecondPlay) {
                setIsSecondPlay(true);
                lottieRef.current?.play(0, 70);
              }
            }}
          />
          <View style={{ gap: 16, alignItems: 'center' }}>
            <View style={styles.infoWrap}>
              <StyledText style={styles.infoText} variant="b-ultra">
                You’ve completed memes quota!
              </StyledText>
              <StyledText style={styles.youCanBecome} variant={'h2'}>
                To get more profiles
              </StyledText>
            </View>
            <Pressable style={styles.buyShortcut} onPress={onTapBuyShortcut}>
              <FastImage
                source={require('@images/shortcut/shortcut-green-icon.webp')}
                style={styles.icon}
              />
              <StyledText
                style={{ color: colors.background.tidalGreen }}
                variant="h4"
              >
                Buy Shortcut
              </StyledText>
            </Pressable>
          </View>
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

export default MemeExhaustionShortcutCard;
