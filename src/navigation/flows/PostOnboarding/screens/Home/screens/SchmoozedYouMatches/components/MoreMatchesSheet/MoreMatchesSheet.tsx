import { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { useUserDetailsQuery } from '@hooks';
import AnimatedLottieView from 'lottie-react-native';
import { colors } from '@foundation';
import { StyledText } from '@components';
import styles from './styles';

const MoreMatchesSheet = () => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const { data: matchWithGenders } = useUserDetailsQuery({
    select: (data) => data.matchWithGenders,
  });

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
      <View style={{ alignSelf: 'center' }}>
        <StyledText
          style={[styles.text, { color: colors.primary.yaleBlue }]}
          variant="b-ultra"
        >
          104 new matches are waiting!
        </StyledText>
        <StyledText style={styles.text} variant="b-ultra">
          React to your current profiles to unlock more!
        </StyledText>
      </View>
    </View>
  );
};

export default MoreMatchesSheet;
