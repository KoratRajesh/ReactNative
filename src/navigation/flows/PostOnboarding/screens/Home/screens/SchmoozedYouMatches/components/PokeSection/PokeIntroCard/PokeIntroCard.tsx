import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, View } from 'react-native';
import { OutlinedText, PrimaryButton, StyledText } from '@components';
import { useEffect, useRef } from 'react';

import CardFrame from '../../../../MemeSwipe/components/CardFrame';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationProp } from '../../../../MemeSwipe/types';
import { Props } from './types';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useUserDetailsQuery } from '@hooks';

const duration = 3000;
const outlineColor = '#3A3F28';
const imageMale =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/meme-card-male.webp';
const imageFemale =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/meme-card-female.webp';
const PokeIntroCard = ({ isFirstCard }: Props) => {
  const { data: userData } = useUserDetailsQuery();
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
      eventName: 'Poke clicked CTA',
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('SchmoozedYou');
  };
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeCard,
      eventName: 'Poke Appeared',
    });
  }, []);

  return (
    <CardFrame extraStyles={styles.cardFrame}>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#03283F', '#032337', '#050D11', '#000000', '#000000']}
          locations={[0, 0.31, 0.46, 0.5, 1]}
          style={styles.topGradientBg}
        />
        <FastImage
          resizeMode="cover"
          style={styles.headerImage}
          source={{
            uri: userData?.gender === 'Male' ? imageMale : imageFemale,
          }}
        />
        <View style={styles.infoWrap}>
          <View style={{ gap: 8, alignItems: 'center' }}>
            <OutlinedText
              outlineColor={outlineColor}
              outlineThickness={5}
              shadowVariant="xl"
              style={styles.shortCutTitle}
              variant="h-bold"
            >
              Poke a profile
            </OutlinedText>
          </View>
          <StyledText style={styles.infoText}>
            {userData?.gender === 'Female' ? 'He' : 'She'} viewed your profile
            but didn’t Schmooze yet. POKE to stand out!
          </StyledText>
          <PrimaryButton
            label="Try POKE now"
            size="lg"
            variant="white"
            icon={
              <FastImage
                style={{ width: 16, height: 16 }}
                source={{
                  uri: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/sy-filter-assets/poke-unselected.webp',
                }}
              />
            }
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

export default PokeIntroCard;
