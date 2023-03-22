import { useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import {
  Divider,
  RangeSlider,
  Show,
  Slider,
  StyledText,
  Switch,
} from '@components';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useToast } from '@providers';

import { debounce } from '@utils';

import styles from './styles';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;
const MIN_DIST: number = Constants.expoConfig?.extra?.userMinMatchDistance;
const MAX_DIST: number = Constants.expoConfig?.extra?.userMaxMatchDistance;

const BottomSheetContent = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h3">Change Match Preference</StyledText>
      <View style={styles.contentWrapper}>
        <View style={styles.section}>
          <View style={styles.sliderWrapper}>
            <StyledText variant="h4">Age Range</StyledText>
            <AgeRangeSlider />
          </View>
          <View style={styles.switchWrapper}>
            <StyledText style={styles.switchLabel} variant="b2-m">
              See people 2 years either side if i ran out
            </StyledText>
            <AgeRangeSwitch />
          </View>
        </View>

        <Divider />

        <View style={styles.section}>
          <View style={styles.sliderWrapper}>
            <StyledText variant="h4">Distance</StyledText>
            <DistanceSlider />
          </View>
          <View style={styles.switchWrapper}>
            <StyledText style={styles.switchLabel} variant="b2-m">
              See people slightly further away if I run out
            </StyledText>
            <DistanceSwitch />
          </View>
        </View>
      </View>
    </View>
  );
};

const AgeRangeSlider = () => {
  const { data } = useUserDetailsQuery({
    select: (data) => ({
      matchWithMaxAge: data.matchWithMaxAge,
      matchWithMinAge: data.matchWithMinAge,
    }),
    notifyOnChangeProps: ['data'],
    onSuccess: (data) => {
      setAgeRange((range) => {
        if (
          range[0] === data.matchWithMinAge &&
          range[1] === data.matchWithMaxAge
        ) {
          return range;
        }

        return [data.matchWithMinAge, data.matchWithMaxAge];
      });
    },
  });

  const [ageRange, setAgeRange] = useState<[number, number]>([
    data?.matchWithMinAge ?? MIN_AGE,
    data?.matchWithMaxAge ?? MAX_AGE,
  ]);

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () =>
      showToast({
        label: 'Failed to update age range preferences. Please try again later',
        type: 'warning',
      }),
  });
  const debouncedMutate = debounce('mutateAgeRange', mutate, 500);

  const updateAgeRange = (minAge: number, maxAge: number) => {
    setAgeRange((range) => {
      if (range[0] === minAge && range[1] === maxAge) {
        return range;
      }

      return [minAge, maxAge];
    });

    debouncedMutate({
      matchWithMaxAge: maxAge,
      matchWithMinAge: minAge,
    });
  };

  return (
    <RangeSlider
      initialEnd={ageRange[1]}
      initialStart={ageRange[0]}
      max={MAX_AGE}
      min={MIN_AGE}
      onChange={updateAgeRange}
    />
  );
};

const AgeRangeSwitch = () => {
  const { data: hasMatchesSlightlyAway = false } = useUserDetailsQuery({
    select: (data) => data.hasMatchesSlightlyAway,
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () =>
      showToast({
        label: 'Failed to update age range preferences. Please try again later',
        type: 'warning',
      }),
  });

  const togglePreference = (hasMatchesSlightlyAway: boolean) => {
    mutate({ hasMatchesSlightlyAway });
  };

  return (
    <Switch isSelected={hasMatchesSlightlyAway} onChange={togglePreference} />
  );
};

const DistanceSlider = () => {
  const { data: maxMatchDistance } = useUserDetailsQuery({
    select: (data) => data.maxMatchDistance,
    notifyOnChangeProps: ['data'],
    onSuccess: (distance) => setDistance(distance),
  });

  const [distance, setDistance] = useState<number | null>(
    maxMatchDistance ?? null
  );

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () =>
      showToast({
        label: 'Failed to update distance preferences. Please try again later',
        type: 'warning',
      }),
  });
  const debouncedMutate = debounce('mutateDistance', mutate, 500);

  const updateDistance = (updatedDist: number) => {
    setDistance(updatedDist);
    debouncedMutate({ maxMatchDistance: updatedDist });
  };

  return (
    <Show when={!!distance}>
      <Slider
        hasLabel
        initialValue={distance!}
        max={MAX_DIST}
        min={MIN_DIST}
        onChange={updateDistance}
      />
    </Show>
  );
};

const DistanceSwitch = () => {
  const { data: hasExpandedMatchesBracket = false } = useUserDetailsQuery({
    select: (data) => data.hasExpandedMatchesBracket,
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () =>
      showToast({
        label: 'Failed to update distance preferences. Please try again later',
        type: 'warning',
      }),
  });

  const togglePreference = (hasExpandedMatchesBracket: boolean) => {
    mutate({ hasExpandedMatchesBracket });
  };

  return (
    <Switch
      isSelected={hasExpandedMatchesBracket}
      onChange={togglePreference}
    />
  );
};

export default BottomSheetContent;
