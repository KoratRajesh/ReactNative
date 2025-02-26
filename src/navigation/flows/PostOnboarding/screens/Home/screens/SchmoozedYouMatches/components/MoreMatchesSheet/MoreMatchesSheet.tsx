import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useEffect, useMemo, useRef } from 'react';
import { useSchmoozedYouMatchesV2, useUserDetailsQuery } from '@hooks';

import AnimatedLottieView from 'lottie-react-native';
import { StyledText } from '@components';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';

const MoreMatchesSheet = () => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const { data: matchWithGenders } = useUserDetailsQuery({
    select: (data) => data.matchWithGenders,
  });
  const { data: totalCounts } = useSchmoozedYouMatchesV2({
    select: (data) => data.totalCounts,
  });

  const selectedFilter = primitiveStorage.getString(
    MetaInfoStorageKeys.SYFilter
  );

  let count = 0;
  switch (selectedFilter) {
    case 'All':
      count = totalCounts?.totalSyMatchesCount ?? 0;
      break;
    case 'Verified':
      count = totalCounts?.totalVerifiedProfiles ?? 0;
      break;
    case 'Active Today':
      count = totalCounts?.totalActiveTodayCount ?? 0;
      break;
    case 'Dating Intentions':
      count = totalCounts?.totalWithDatingIntentionsCount ?? 0;
      break;
    case 'Filled bio':
      count = totalCounts?.totalWithPromptsCount ?? 0;
      break;
    case 'Hometown':
      count = totalCounts?.totalWithHometownCount ?? 0;
      break;
    case 'Religious Belief':
      count = totalCounts?.totalWithReligiousBeliefCount ?? 0;
      break;
  }
  // const { data: onlyVerifiedProfiles } = useFetchSYFilters({
  //   select: (data) => data.onlyVerifiedProfiles,
  // });

  // const renderedText = useMemo(() => {
  //   if (!onlyVerifiedProfiles || !totalVerifiedProfiles) {
  //     return (
  //       <StyledText style={styles.text}>
  //         {`Don't miss out! Respond to above matches to unlock your hidden likes.`}
  //       </StyledText>
  //     );
  //   }

  //   if (totalVerifiedProfiles >= 12) {
  //     return (
  //       <HighlightedText
  //         color={colors.primary.yaleBlue}
  //         coloredWords={['verified', 'users']}
  //         style={styles.text}
  //         text="Unlock likes from other verified users by responding to the above 👆🏽 people first!"
  //       />
  //     );
  //   } else {
  //     return (
  //       <StyledText style={styles.text}>
  //         {`You're only seeing likes from verified users, turn off the filter to see all likes.`}
  //       </StyledText>
  //     );
  //   }
  // }, [onlyVerifiedProfiles, totalVerifiedProfiles]);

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
      <View style={{ alignSelf: 'center', paddingHorizontal: 20 }}>
        <StyledText
          style={[styles.text, { color: colors.primary.yaleBlue }]}
          variant="b-ultra"
        >
          {count} new matches are waiting!
        </StyledText>
        <StyledText style={styles.text} variant="b-ultra">
          React to your current profiles to unlock more!
        </StyledText>
      </View>
    </View>
  );
};

export default MoreMatchesSheet;
