import { ScreenFrame, StyledText } from '@components';
import { useSendFacebookEventMutation, useUserDetailsQuery } from '@hooks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Animated as RNAnimated, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { AnalyticsManager } from '@managers';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { Gender } from '@types';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { ProgressRing } from './components';
import styles from './styles';
import { Props } from './types';

const introLottie = {
  Female: require('@lottie/Onboarding/women-intro.json'),
  Male: require('@lottie/Onboarding/men-intro.json'),
  'Non-Binary': require('@lottie/Onboarding/non-binary-intro.json'),
};

const PROFILE_TOP = ['#052941', '#01121D'];
const SCREEN_BG = ['#04314E', '#010F18'];
const OVERLAY = [
  'rgba(0, 0, 0, 1)',
  'rgba(0, 0, 0, 0.97)',
  'rgba(0, 0, 0, 0.92)',
  'rgba(0, 0, 0, 0.84)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.4)',
];

const screenHeight = Dimensions.get('window').height;
const numbers = [7341, 8932, 7864];
const duration = 1500;

const SchmoozeIntroScreen = ({ navigation }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const profilePrefLocRef = useRef<AnimatedLottieView>(null);
  const [progress, setProgress] = useState(0);
  const translateY = useRef(new RNAnimated.Value(screenHeight)).current;
  const translateYS = useRef(new RNAnimated.Value(screenHeight)).current;
  const opacityZ = useRef(new RNAnimated.Value(0)).current;
  const ringOpacity = useRef(new RNAnimated.Value(1)).current;
  const randomNumberRef = useRef(
    numbers[Math.floor(Math.random() * numbers.length)]
  );
  const [count, setCount] = useState(0);
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0].photoUrl,
      matchWithGenders: data.matchWithGenders,
      gender: data.gender,
    }),
  });

  const { mutate: facebookAdMutate } = useSendFacebookEventMutation({});

  const useIntroLottie = (): Gender => {
    return useMemo(() => {
      const hasMale = userDetails?.matchWithGenders.includes('Male');
      const hasFemale = userDetails?.matchWithGenders.includes('Female');
      const hasNonBinary = userDetails?.matchWithGenders.includes('Non-Binary');

      if (hasNonBinary) return 'Non-Binary';
      if (hasMale && hasFemale) return 'Female';
      if (hasMale) return 'Male';
      if (hasFemale) return 'Female';
      return 'Male';
    }, []);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      RNAnimated.timing(translateY, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }).start();
    }, 1100);
    return () => clearTimeout(timeout);
  }, [translateY]);

  useEffect(() => {
    const timeout1 = setTimeout(() => {
      RNAnimated.timing(translateY, {
        toValue: -screenHeight,
        duration: 800,
        useNativeDriver: true,
      }).start();
      RNAnimated.timing(translateYS, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }, 9300);
    const timeout2 = setTimeout(() => {
      let start = null;
      const step = (timestamp) => {
        if (!start) start = timestamp;
        const progress = timestamp - (start ?? 0);
        const value = Math.min(
          randomNumberRef.current,
          Math.floor((progress / duration) * randomNumberRef.current)
        );
        setCount(value);
        if (progress < duration) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
      lottieRef.current?.play();
    }, 9800);
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [translateY, translateYS]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      RNAnimated.timing(ringOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }, 12000);
    return () => {
      clearTimeout(timeout);
    };
  }, [ringOpacity]);

  const navigateToIntroVibeCheckScreen = useCallback(() => {
    if (userDetails?.gender != 'Non-Binary') {
      AnalyticsManager.registerAdsEvent(
        `${userDetails?.gender.toLowerCase()}_user_signed_up`
      );

      AnalyticsManager.sendAppEventToAdjust(
        userDetails?.gender === 'Male'
          ? AdjustEventTokenEnum.MaleUserSignedUp
          : AdjustEventTokenEnum.FemaleUserSignedUp
      );
      facebookAdMutate({
        eventName:
          userDetails?.gender === 'Male'
            ? 'Male User Signed Up'
            : 'Female User Signed Up',
      });
    }
    setTimeout(() => {
      navigation.navigate('IntroVibeCheck');
    }, 800);
  }, [facebookAdMutate, navigation, userDetails?.gender]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      RNAnimated.timing(opacityZ, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
      navigateToIntroVibeCheckScreen();
    }, 13000);
    return () => {
      clearTimeout(timeout);
    };
  }, [navigateToIntroVibeCheckScreen, opacityZ]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      profilePrefLocRef.current?.play();
      const startTime = Date.now();
      const duration = 7000;
      const updateProgress = () => {
        const elapsed = Date.now() - startTime;
        const percentage = Math.min((elapsed / duration) * 100, 100);
        setProgress(Math.round(percentage));
        if (elapsed < duration) {
          requestAnimationFrame(updateProgress);
        }
      };
      requestAnimationFrame(updateProgress);
    }, 2100);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={SCREEN_BG}
          locations={[0, 1]}
          style={styles.bgGradient}
        />
        <AnimatedLottieView
          autoPlay
          cacheComposition
          hardwareAccelerationAndroid
          source={introLottie[useIntroLottie()]}
          style={styles.bglottie}
        />
        <LinearGradient
          colors={OVERLAY}
          end={{ x: 0, y: 1 }}
          locations={[0, 0.5, 0.65, 0.75, 0.9, 1]}
          start={{ x: 0, y: 0 }}
          style={styles.overlayGradient}
        />
        <RNAnimated.View
          style={[styles.centerInfoWrap, { transform: [{ translateY }] }]}
        >
          <View style={styles.profilePicCircular}>
            <ProgressRing
              completePercent={progress}
              style={styles.progressRing}
            />
            <FastImage
              resizeMode="cover"
              source={{ uri: userDetails?.firstImage ?? '' }}
              style={styles.profileImage}
            />
          </View>
          <StyledText style={styles.weCuratingText} variant="h3">
            We're curating profiles just for you—based on
          </StyledText>
          <AnimatedLottieView
            ref={profilePrefLocRef}
            cacheComposition
            hardwareAccelerationAndroid
            loop={false}
            source={require('@lottie/Onboarding/profile-pref-loc.json')}
            style={styles.profilePrefLoclottie}
          />
        </RNAnimated.View>
        <RNAnimated.View
          style={[
            styles.matchPrefViewWrap,
            { transform: [{ translateY: translateYS }] },
          ]}
        >
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay={false}
            cacheComposition={false}
            loop={false}
            source={require('@lottie/Onboarding/sparkles.json')}
            style={styles.confetti}
          />
          <RNAnimated.View
            style={[
              styles.matchPrefProgressRing,
              {
                opacity: ringOpacity,
              },
            ]}
          >
            <ProgressRing
              completePercent={100}
              strokeWidth={2}
              style={styles.matchPrefProgressRing}
            />
          </RNAnimated.View>
          <View>
            <LinearGradient
              colors={PROFILE_TOP}
              locations={[0, 1]}
              style={styles.profileImageTopGradient}
            />
            <FastImage
              resizeMode="cover"
              source={{ uri: userDetails?.firstImage ?? '' }}
              style={styles.userProfile}
            />
          </View>
          <View style={styles.countInfoWrap}>
            <StyledText style={styles.countText} variant="h-ultra-max">
              {count}
            </StyledText>
            <StyledText style={styles.peopleMatch} variant="b-ultra">
              people match your preference
            </StyledText>
          </View>
        </RNAnimated.View>
        <RNAnimated.View
          style={[
            styles.bgGradient,
            {
              opacity: opacityZ,
            },
          ]}
        >
          <LinearGradient
            colors={SCREEN_BG}
            locations={[0, 1]}
            style={styles.bgGradient}
          />
        </RNAnimated.View>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozeIntroScreen;
