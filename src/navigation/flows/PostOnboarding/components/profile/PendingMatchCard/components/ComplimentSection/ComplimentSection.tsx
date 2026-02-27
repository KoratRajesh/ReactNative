import { Animated, Easing, Pressable, View, ViewStyle } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { colors } from '@foundation';

import { IconButton, StyledText } from '@components';

import type { Props } from './types';
import styles from './styles';
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ComplimentSectionContext } from '../CardContent/CardContent';
import { pendingMatchCardScrollEventEmitter } from '../../PendingMatchCard';
import { useFetchInitData } from '@hooks';

export const textMap = {
  POV_MEMES: 'memes',
  PHOTO_DUMP: 'photo',
  PROMPTS: 'prompt',
  WATCHLIST: 'bingelist',
  ARTISTS: 'playlist',
  UGC_MEMES: 'memes',
  USER_MEME_INSIGHTS: 'personality',
  USER_INTERESTS: 'interests',
  BIO: 'Bio',
};

const ComplimentSection = ({
  section,
  borderRadius,
  variant,
  meta,
  bgColor,
  onPress,
}: Props) => {
  const handleComplimentPress = useContext(ComplimentSectionContext);
  const onPressCompliment = () => {
    if (onPress) onPress();
    handleComplimentPress(section, meta);
  };

  const wrapeprStyles: ViewStyle = {
    backgroundColor:
      bgColor ??
      (variant === 'green'
        ? colors.greenShades.matchRecCard
        : colors.common.transparent),
    opacity: variant === 'green' ? 1 : 0,
    borderBottomLeftRadius: borderRadius,
    borderBottomRightRadius: borderRadius,
  };
  const [index, setIndex] = useState(0);
  const translateY = useRef(new Animated.Value(0)).current;
  const sentences = [`Compliment ${textMap[section]}`, `Use free compliments`];

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isScrollIdle = useRef(false);

  const { data: config } = useFetchInitData();
  const haveFreeCompliment = useMemo(() => {
    return config?.userAppConfig?.isFreeComplimentAvailable ?? false;
  }, [config?.userAppConfig?.isFreeComplimentAvailable]);

  const animateSlide = useCallback(() => {
    setIndex((prev) => (prev + 1) % sentences.length);
    translateY.setValue(18);
    Animated.timing(translateY, {
      toValue: 0,
      duration: 400,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [sentences.length, translateY]);

  const clearPendingTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => {
    if (!haveFreeCompliment) {
      setIndex(0);
      clearPendingTimeout();
    }
  }, [haveFreeCompliment]);

  const onScrollStart = useCallback(() => {
    clearPendingTimeout();
    setIndex(0);
    isScrollIdle.current = false;
  }, []);

  const onScrollEnd = useCallback(() => {
    clearPendingTimeout();
    isScrollIdle.current = true;
    timeoutRef.current = setTimeout(() => {
      if (isScrollIdle.current) {
        animateSlide();
        isScrollIdle.current = false;
      }
    }, 3000);
  }, [animateSlide]);

  useEffect(() => {
    if (haveFreeCompliment) {
      pendingMatchCardScrollEventEmitter.on('scrollStart', onScrollStart);
      pendingMatchCardScrollEventEmitter.on('scrollEnd', onScrollEnd);
      return () => {
        pendingMatchCardScrollEventEmitter.off('scrollStart', onScrollStart);
        pendingMatchCardScrollEventEmitter.off('scrollEnd', onScrollEnd);
      };
    }
  }, [haveFreeCompliment, onScrollEnd, onScrollStart]);
  return (
    <Pressable
      style={[styles.wrapper, wrapeprStyles]}
      onPress={onPressCompliment}
    >
      <View style={styles.complimentView}>
        <View style={styles.container}>
          <Animated.View
            style={[styles.animatedWrapper, { transform: [{ translateY }] }]}
          >
            <StyledText style={styles.complimentText} variant="b1">
              {sentences[index]}
            </StyledText>
            <StyledText style={styles.complimentText} variant="b1">
              {sentences[(index + 1) % sentences.length]}
            </StyledText>
          </Animated.View>
        </View>
        <IconButton
          colorScheme="darkblue"
          icon={
            <FastImage
              source={require('@images/match-recommendation-screen/thunder-white.webp')}
              style={styles.complimentButton}
            />
          }
          onPress={onPressCompliment}
        />
      </View>
    </Pressable>
  );
};

export default ComplimentSection;
