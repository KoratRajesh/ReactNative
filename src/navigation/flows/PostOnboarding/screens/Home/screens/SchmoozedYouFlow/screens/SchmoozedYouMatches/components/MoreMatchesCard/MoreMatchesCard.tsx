import {
  useFetchSYFilters,
  useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
} from '@hooks';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useMemo, useRef } from 'react';
import styles from './styles';
import { View } from 'react-native';
import { HighlightedText, StyledText } from '@components';
import { colors } from '@foundation';
const MoreMatchesCard = () => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const { data: matchWithGenders } = useUserDetailsQuery({
    select: (data) => data.matchWithGenders,
  });
  const { data: buckets } = useSchmoozedYouMatchesV2({
    select: (data) => data.bucketedSyMatches,
  });
  const { data: onlyVerifiedProfiles } = useFetchSYFilters({
    select: (data) => data.onlyVerifiedProfiles,
  });

  const verifiedMatchesCount = useMemo(() => {
    const verifiedBucket = buckets?.find(
      (bucket) => bucket.name === 'VERIFIED'
    );
    return (
      (verifiedBucket?.matches.length ?? 0) +
      (verifiedBucket?.remainingCount ?? 0)
    );
  }, [buckets]);

  const renderedText = useMemo(() => {
    if (!onlyVerifiedProfiles) {
      return (
        <StyledText style={styles.text}>
          {`Don't miss out! Respond above matches to unlock your hidden likes.`}
        </StyledText>
      );
    }

    if (verifiedMatchesCount >= 12) {
      return (
        <HighlightedText
          color={colors.primary.yaleBlue}
          coloredWords={['verified', 'profiles']}
          style={styles.text}
          text="Unlock other verified profiles who liked you once you respond to the above 👆🏽 people!"
        />
      );
    } else {
      return (
        <StyledText style={styles.text}>
          {`You're only seeing verified profiles right now. Turn off the filter to view all likes.`}
        </StyledText>
      );
    }
  }, [onlyVerifiedProfiles, verifiedMatchesCount]);

  const lottieSource = useMemo(() => {
    if (!matchWithGenders || matchWithGenders.length > 1) {
      return require('@lottie/match-recommendation/sy-more-likes-nb.json');
    }

    const gender = matchWithGenders[0];
    if (gender === 'Male') {
      return require('@lottie/match-recommendation/sy-more-likes-men.json');
    }
    if (gender === 'Female') {
      return require('@lottie/match-recommendation/sy-more-likes-female.json');
    }

    return require('@lottie/match-recommendation/sy-more-likes-nb.json');
  }, [matchWithGenders]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (lottieRef.current) {
      timeout = setTimeout(() => {
        lottieRef.current?.play();
      }, 400);
    }
    return () => clearTimeout(timeout);
  }, [lottieRef]);

  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        ref={lottieRef}
        loop
        resizeMode="cover"
        source={lottieSource}
        speed={0.75}
        style={styles.lottie}
      />
      {renderedText}
    </View>
  );
};

export default MoreMatchesCard;
