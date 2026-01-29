import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useEffect, useMemo, useRef } from 'react';
import { useSchmoozedYouMatchesV2, useUserDetailsQuery } from '@hooks';

import AnimatedLottieView from 'lottie-react-native';
import { PrimaryButton, StyledText } from '@components';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';

const MoreMatchesSheet = () => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const { data: matchWithGenders } = useUserDetailsQuery({
    select: (data) => data.matchWithGenders,
  });
  const { data: filterConfig } = useSchmoozedYouMatchesV2({
    select: (data) => data.filterConfig,
  });

  const selectedFilter = primitiveStorage.getString(
    MetaInfoStorageKeys.SYFilter
  );

  const count =
    filterConfig?.filters.find((filter) => filter.key === selectedFilter)
      ?.count ?? 0;

  const countDisplayThreshold =
    filterConfig?.filters.find((filter) => filter.key === selectedFilter)
      ?.countDisplayThreshold ?? 500;

  const description = filterConfig?.filters.find(
    (filter) => filter.key === selectedFilter
  )?.bottomSheetConfig.description;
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
      <View style={{ gap: 20 }}>
        <View style={{ alignSelf: 'center', paddingHorizontal: 20 }}>
          <StyledText style={[styles.text, { color: colors.primary.yaleBlue }]}>
            {count > countDisplayThreshold
              ? countDisplayThreshold + '+'
              : count}{' '}
            new matches are waiting!{' '}
            <StyledText style={styles.text}>{description}</StyledText>
          </StyledText>
        </View>
        <View style={{ paddingHorizontal: 20 }}>
          <PrimaryButton label={'See who likes you'} size="lg" />
        </View>
      </View>
    </View>
  );
};

export default MoreMatchesSheet;
