import * as Haptics from 'expo-haptics';
import { Animated, View } from 'react-native';
import { OutlinedText, PrimaryButton, StyledText } from '@components';
import { useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import CardFrame from '../../../MemeSwipe/components/CardFrame';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { NavigationProp } from '../../../MemeSwipe/types';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';

const duration = 3000;
const outlineColor = '#3A3F28';

const ShortcutIntroCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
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
    <CardFrame extraStyles={styles.cardFrame}>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#03283F', '#032337', '#050D11', '#000000', '#000000']}
          locations={[0, 0.31, 0.46, 0.5, 1]}
          style={styles.topGradientBg}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/shortcut/shortcut-intro-card-top.webp')}
          style={styles.headerImage}
        />
        <View style={styles.infoWrap}>
          <View style={{ gap: 8, alignItems: 'center' }}>
            <StyledText style={styles.introducingText} variant={'b1'}>
              Introducing
            </StyledText>
            <OutlinedText
              outlineColor={outlineColor}
              outlineThickness={5}
              shadowVariant="xl"
              style={styles.shortCutTitle}
              variant="h-bold"
            >
              SHORTCUT
            </OutlinedText>
          </View>
          <StyledText style={styles.infoText}>
            Skip the meme swiping. Directly see profile suggestions.
          </StyledText>
          <PrimaryButton
            label="See 10 profiles"
            size="lg"
            onPress={onPressSeeProfiles}
          />
        </View>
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
      </View>
    </CardFrame>
  );
};

export default ShortcutIntroCard;
