import { useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import { Slider, StyledText, Switch } from '@components';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useToast } from '@providers';

import { debounce } from '@utils';

import styles from './styles';
import { colors } from '@foundation';

const MIN_DIST: number = Constants.expoConfig?.extra?.userMinMatchDistance;
const MAX_DIST: number = Constants.expoConfig?.extra?.userMaxMatchDistance;

const DistanceRange = () => {
  return (
    <View style={styles.wrapper}>
      <DistanceRangeSlider />
      <DistanceSwitch />
    </View>
  );
};

const DistanceRangeSlider = () => {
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
    <View style={styles.distanceRangeWrapper}>
      <View style={styles.distanceHeaderWrapper}>
        <StyledText style={styles.title} variant="h4">
          Distance
        </StyledText>
        <StyledText style={styles.rangeText} variant="b1-m">
          Up to{' '}
          {
            <StyledText
              style={styles.distanceText}
            >{`${distance} Km `}</StyledText>
          }
          away
        </StyledText>
      </View>
      <Slider
        hasLabel
        initialValue={distance!}
        max={MAX_DIST}
        min={MIN_DIST}
        variant="experimental"
        onChange={updateDistance}
      />
    </View>
  );
};

const DistanceSwitch = () => {
  const { data: hasMatchesSlightlyAway = false } = useUserDetailsQuery({
    select: (data) => data.hasMatchesSlightlyAway,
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

  const togglePreference = (hasMatchesSlightlyAway: boolean) => {
    mutate({ hasMatchesSlightlyAway });
  };
  return (
    <View style={styles.switchView}>
      <View style={styles.textContainer}>
        <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
          See people slightly further away if I run out
        </StyledText>
      </View>
      <Switch
        isSelected={hasMatchesSlightlyAway}
        variant="experimental"
        onChange={togglePreference}
      />
    </View>
  );
};

export default DistanceRange;
