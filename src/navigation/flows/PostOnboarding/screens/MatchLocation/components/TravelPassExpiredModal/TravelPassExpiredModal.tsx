import { HighlightedText, PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useBehaviourScore,
  useFetchAvailableItems,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import { formatExpiryDate } from '@utils/utility';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { PostOnboardingNavigationProp } from '../../../../types';
import styles from './styles';
import { Props } from './types';

const duration = 600;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TravelPassExpiredModal = ({ onClose, intervention }: Props) => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const { mutate: initMutate } = useInitDataMutation();
  const { data: behaviourScoreData } = useBehaviourScore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { data: availableItems } = useFetchAvailableItems();
  const score = behaviourScoreData?.userBehaviourScore ?? 0;
  const logicTextOpacity = useRef(new Animated.Value(0)).current;
  const logicTextTranslate = useRef(new Animated.Value(-10)).current;
  const btnOpacity = useRef(new Animated.Value(0)).current;
  const btnTranslate = useRef(new Animated.Value(-10)).current;
  const containerHeight = useRef(new Animated.Value(0)).current;
  const { data: userData } = useUserDetailsQuery();
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 0.7,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.IntroProfileRating,
      eventName: 'landing page appeared',
    });
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const todayDate = new Date().toISOString().split('T')[0];
      initMutate({
        behaviorScore: {
          introShown: true,
          cardShownDate: todayDate,
          cardShownCount: 2,
        },
      });
    }, 1000);
    return () => clearTimeout(timeout);
  }, [initMutate]);

  const sendEventIntroFinish = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.IntroProfileRating,
      eventName: 'intro finished',
    });
  };

  useEffect(() => {
    const timeoutReveal = setTimeout(() => {
      let start = null;
      const step = (timestamp) => {
        if (!start) start = timestamp;
        const progress = timestamp - (start ?? 0);
        if (Platform.OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        if (progress < duration) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 300);

    const timeoutAnim = setTimeout(() => {
      Animated.timing(containerHeight, {
        toValue: 140,
        duration: 400,
        useNativeDriver: false,
      }).start();

      setTimeout(() => {
        sendEventIntroFinish();

        Animated.parallel([
          Animated.timing(logicTextOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(logicTextTranslate, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(btnOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(btnTranslate, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      }, 100);
    }, 1300);

    return () => {
      clearTimeout(timeoutReveal);
      clearTimeout(timeoutAnim);
    };
  }, [
    btnOpacity,
    btnTranslate,
    containerHeight,
    logicTextOpacity,
    logicTextTranslate,
    score,
  ]);

  const renewYourPlan = useCallback(() => {
    if (intervention?.type === 'TRAVEL_PASS_LOCATION_CHANGE') {
      onClose();
      return;
    }
    navigation.navigate('Monetization', {
      screen: 'TravelPassScreen',
      params: {
        groupType: 'TRAVEL_PASS',
        source: 'Travel Pass',
      },
    });
    onClose();
  }, [intervention?.type, navigation, onClose]);
  console.log('>>itervention', intervention?.type);
  return (
    <View style={styles.wrapper}>
      <AnimatedPressable
        style={[styles.bgWrapper, { opacity: fadeAnim }]}
        onPress={onClose}
      />
      <View style={styles.matchLocationCard}>
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/match-location/travel-pass-green.webp')}
          style={styles.travelPassIcon}
        />
        {!!availableItems?.itemsExpireAt?.travelPass &&
          availableItems?.itemsExpireAt?.travelPass > 0 &&
          intervention?.type === 'TRAVEL_PASS_LOCATION_CHANGE' && (
            <View
              style={{
                paddingHorizontal: 12,
                borderWidth: 0.8,
                borderColor: colors.greenShades.greenDull2,
                borderRadius: borderRadii.md,
                backgroundColor: colors.greenShades.gShadesGreen_9,
                alignSelf: 'center',
                marginTop: dimensions[4],
                paddingVertical: dimensions[1],
              }}
            >
              <StyledText
                style={{ color: colors.greenShades.gShadesGreen_3 }}
                variant="b2-m"
              >
                {formatExpiryDate(
                  availableItems?.itemsExpireAt?.travelPass ?? 0
                )}
              </StyledText>
            </View>
          )}
        <View style={{ gap: 12, paddingVertical: 24 }}>
          {!!intervention?.modal_meta?.title && (
            <StyledText style={{ textAlign: 'center' }} variant="h3">
              {intervention?.modal_meta?.title}
            </StyledText>
          )}
          {!!intervention?.modal_meta?.body_1 && (
            <HighlightedText
              color={colors.primary.blueShadesBlue_4}
              coloredWords={[userData?.city || '']}
              text={intervention?.modal_meta?.body_1 || ''}
              normalColor={
                intervention?.type === 'TRAVEL_PASS_LOCATION_CHANGE'
                  ? colors.typography.vampireBlack
                  : colors.typography.onyx
              }
              style={{
                textAlign: 'center',
              }}
              variant={
                intervention?.type === 'TRAVEL_PASS_LOCATION_CHANGE'
                  ? 'h4'
                  : 'b1-m'
              }
            />
          )}
        </View>
        <PrimaryButton
          label={intervention?.modal_meta?.body_2 || ''}
          size="lg"
          onPress={renewYourPlan}
        />
        {!!intervention?.modal_meta?.body_3 && (
          <LinearGradient
            colors={['#FCFDFF', '#EDF6FF']}
            style={{
              paddingTop: 16,
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: borderRadii.md,
              marginTop: dimensions[4],
            }}
          >
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/common/user-white-placeholder.webp')}
              style={styles.userPic}
            />
            <StyledText
              style={{ color: colors.divider.dividerDark, flexShrink: 1 }}
              variant="c1-m"
            >
              {intervention?.modal_meta?.body_3 || ''}
            </StyledText>
          </LinearGradient>
        )}
      </View>
    </View>
  );
};

export default TravelPassExpiredModal;
