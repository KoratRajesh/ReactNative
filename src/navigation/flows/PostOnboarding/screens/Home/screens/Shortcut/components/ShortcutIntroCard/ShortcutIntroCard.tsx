import * as Haptics from 'expo-haptics';
import { Animated, View } from 'react-native';
import { PrimaryButton, StyledText } from '@components';
import { useEffect, useRef } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { useNavigation } from '@react-navigation/native';
import CardFrame from '../../../MemeSwipe/components/CardFrame';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { NavigationProp } from '../../../MemeSwipe/types';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';

const duration = 3000;
const ShortcutIntroCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const lottieRef = useRef<AnimatedLottieView>(null);
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    if (isFirstCard) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeCard,
        eventName: 'Shortcut appeared',
      });
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
      lottieRef.current?.play();
    } else {
      lottieRef.current?.pause();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);

  const onPressSeeProfiles = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeCard,
      eventName: 'SC Clicked CTA',
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('Shortcut');
  };

  return (
    <CardFrame extraStyles={{ borderWidth: 0 }}>
      <View style={styles.wrapper}>
        <View style={styles.cardTopWrap}>
          <LinearGradient
            colors={['#235A7D', '#032337']}
            style={styles.topGradientBg}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/shortcut-intro-card-top.webp')}
            style={styles.headerImage}
          />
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
          <View style={styles.arcWrap}>
            <Svg
              height="100%"
              preserveAspectRatio="none"
              viewBox="0 0 1 1"
              width="100%"
            >
              <Path
                d="M 0,1 Q 0.5,0 1,1"
                fill={colors.common.black}
                strokeWidth={0.01}
              />
            </Svg>
          </View>
        </View>
        <View style={styles.infoWrap}>
          <View style={{ gap: 20, alignItems: 'center' }}>
            <StyledText style={styles.shortCutTitle} variant={'h-bold'}>
              SHORTCUT
            </StyledText>
            <StyledText style={styles.infoText} variant={'h3-m'}>
              You’ve unlocked 10 profiles, go check them out!
            </StyledText>
          </View>
          <PrimaryButton
            label="See 10 profiles"
            size="lg"
            onPress={onPressSeeProfiles}
          />
        </View>
      </View>
    </CardFrame>
  );
};

export default ShortcutIntroCard;
