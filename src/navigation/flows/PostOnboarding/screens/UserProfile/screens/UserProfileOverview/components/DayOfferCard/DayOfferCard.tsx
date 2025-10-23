import { CrossIcon, HighlightedText, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';

const DayOfferCard = ({
  dismissModal,
  title,
  titleHighlightedWords,
  price,
  expiresIn,
  onTimeEnd,
}: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  const [remainingTime, setRemainingTime] = useState(expiresIn);
  const intervalRef = useRef<number | null>(null);
  const hasEnded = useRef(false);

  useEffect(() => {
    setRemainingTime(expiresIn);
    hasEnded.current = false;
  }, [expiresIn]);

  useEffect(() => {
    if (remainingTime <= 0) return;

    intervalRef.current = setInterval(() => {
      setRemainingTime((prev) => {
        const newTime = prev - 1000;
        if (newTime <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (!hasEnded.current) {
            hasEnded.current = true;
            onTimeEnd?.();
          }
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [onTimeEnd, remainingTime]);

  const time = useMemo(() => {
    const hours = Math.floor(remainingTime / 3600000);
    const minutes = Math.floor((remainingTime % 3600000) / 60000);
    const seconds = Math.floor((remainingTime % 60000) / 1000);
    return { hours, minutes, seconds };
  }, [remainingTime]);

  const formatTime = (val: number) => String(val).padStart(2, '0');
  const unitLabel = time.hours > 0 ? 'Hrs' : time.minutes > 0 ? 'Mins' : 'Secs';

  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/user-profile/pip-boost.webp')}
        style={styles.bgImage}
      />
      <View style={styles.innerWrapper}>
        <View style={styles.infoWrap}>
          <HighlightedText
            exactMatch
            color={colors.background.tidalGreen}
            colorVariant="b-ultra"
            coloredWords={titleHighlightedWords}
            normalColor={colors.common.white}
            text={title}
            variant="b-ultra"
          />
          <StyledText style={styles.subTitle} variant="h2">
            {`₹${price}`}
          </StyledText>
        </View>
        <View style={styles.timerInfo}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            loop
            cacheComposition={false}
            source={require('@lottie/user-profile/alert-blinker.json')}
            style={styles.blink}
          />
          <StyledText style={styles.whiteColor} variant="b2">
            Expires in{' '}
            <StyledText style={styles.tidalGreenColor} variant="b2">
              {formatTime(time.hours)}:{formatTime(time.minutes)}:
              {formatTime(time.seconds)}{' '}
            </StyledText>
            <StyledText style={styles.whiteColor} variant="b2">
              {unitLabel}
            </StyledText>
          </StyledText>
        </View>
      </View>
      <Pressable
        hitSlop={32}
        style={styles.crossIconWrapper}
        onPress={dismissModal}
      >
        <CrossIcon color={colors.common.white} size={16} />
      </Pressable>
    </View>
  );
};

export default DayOfferCard;
