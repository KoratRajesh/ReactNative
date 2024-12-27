import {
  useSchmoozedYouCache,
  useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
} from '@hooks';
import AnimatedLottieView, { LottieViewProps } from 'lottie-react-native';
import { useMemo } from 'react';
import styles from './styles';
import { View } from 'react-native';
import { HighlightedText, StyledText } from '@components';
import { colors } from '@foundation';
const MoreMatchesCard = () => {
  const { data: gender } = useUserDetailsQuery({
    select: (data) => data.gender,
  });
  const { data: buckets } = useSchmoozedYouMatchesV2({
    select: (data) => data.bucketedSyMatches,
  });
  const { data: isVerificationFilterEnabled } = useSchmoozedYouCache({
    select: (data) => data.isVerificationFilterEnabled,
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
    if (!isVerificationFilterEnabled) {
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
  }, [isVerificationFilterEnabled, verifiedMatchesCount]);

  const lottieSource = useMemo(() => {
    let source: LottieViewProps['source'] | undefined = undefined;
    switch (gender) {
      case 'Male':
        source = require('@lottie/match-recommendation/sy-more-likes-men.json');
        break;
      case 'Female':
        source = require('@lottie/match-recommendation/sy-more-likes-female.json');
        break;
      case 'Non-Binary':
        source = require('@lottie/match-recommendation/sy-more-likes-nb.json');
        break;
      default:
        break;
    }
    return source;
  }, [gender]);
  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        source={lottieSource}
        style={styles.lottie}
      />
      {renderedText}
    </View>
  );
};

export default MoreMatchesCard;
