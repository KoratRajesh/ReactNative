import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useEffect, useMemo, useRef } from 'react';
import { useSchmoozedYouMatchesV2, useUserDetailsQuery } from '@hooks';

import AnimatedLottieView from 'lottie-react-native';
import { PrimaryButton, StyledText } from '@components';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import React from 'react';

const HIGHLIGHT_REGEX = /\$\$([^$]+)\$\$/g;
const LOTTIE_SOURCES = {
  NB: require('@lottie/match-recommendation/sy-more-likes-nb.json'),
  MEN: require('@lottie/match-recommendation/sy-more-likes-men.json'),
  FEMALE: require('@lottie/match-recommendation/sy-more-likes-female.json'),
} as const;

const MoreMatchesSheet = ({
  onPressSeeWhoLikesYou,
}: {
  onPressSeeWhoLikesYou: () => void;
}) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  const { data: matchWithGenders } = useUserDetailsQuery({
    select: (data) => data.matchWithGenders,
  });

  const { data: filterConfig } = useSchmoozedYouMatchesV2({
    select: (data) => data.filterConfig,
  });

  const selectedFilter = useMemo(
    () => primitiveStorage.getString(MetaInfoStorageKeys.SYFilter),
    []
  );

  const bottomSheetConfig = useMemo(() => {
    if (!filterConfig?.filters || !selectedFilter) return null;
    return filterConfig.filters.find((f) => f.key === selectedFilter)
      ?.bottomSheetConfig;
  }, [filterConfig, selectedFilter]);

  const description = bottomSheetConfig?.description ?? '';

  const highlightedDescription = useMemo(() => {
    if (!description) return null;

    return description.split(HIGHLIGHT_REGEX).map((part, index) => {
      const key = `${index}-${part.slice(0, 10)}`;
      if (index % 2 === 1) {
        return (
          <StyledText
            key={key}
            style={{ color: colors.primary.blueShadesBlue_4 }}
            variant="b2-m"
          >
            {part}
          </StyledText>
        );
      }

      return <React.Fragment key={key}>{part}</React.Fragment>;
    });
  }, [description]);

  const lottieSource = useMemo(() => {
    if (!matchWithGenders || matchWithGenders.length !== 1) {
      return LOTTIE_SOURCES.NB;
    }

    const gender = matchWithGenders[0];
    switch (gender) {
      case 'Male':
        return LOTTIE_SOURCES.MEN;
      case 'Female':
        return LOTTIE_SOURCES.FEMALE;
      default:
        return LOTTIE_SOURCES.NB;
    }
  }, [matchWithGenders]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      lottieRef.current?.play();
    }, 400);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <View>
      <AnimatedLottieView
        ref={lottieRef}
        loop
        resizeMode="cover"
        source={lottieSource}
        speed={0.75}
        style={styles.lottie}
      />
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <StyledText style={styles.text} variant="b2-m">
            {highlightedDescription}
          </StyledText>
        </View>
        <View style={styles.buttonContainer}>
          <PrimaryButton
            label="See who likes you"
            size="lg"
            onPress={onPressSeeWhoLikesYou}
          />
        </View>
      </View>
    </View>
  );
};

export default React.memo(MoreMatchesSheet);
