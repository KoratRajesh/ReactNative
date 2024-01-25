import { useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import { Slider, StyledText, Switch } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

const MIN_DIST: number = Constants.expoConfig?.extra?.userMinMatchDistance;
const MAX_DIST: number = Constants.expoConfig?.extra?.userMaxMatchDistance;

const DistanceRange = ({ onChangeData }) => {
  return (
    <View style={styles.wrapper}>
      <DistanceRangeSlider onChangeData={onChangeData} />
      <DistanceSwitch onChangeData={onChangeData} />
    </View>
  );
};

const DistanceRangeSlider = ({ onChangeData }) => {
  const { data: maxMatchDistance } = useUserDetailsQuery({
    select: (data) => data.maxMatchDistance,
    notifyOnChangeProps: ['data'],
    onSuccess: (distance) => setDistance(distance),
  });
  console.log(maxMatchDistance);
  const [distance, setDistance] = useState<number | null>(
    maxMatchDistance ?? null
  );

  const updateDistance = (updatedDist: number) => {
    setDistance(updatedDist);
    onChangeData({ maxMatchDistance: updatedDist });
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

const DistanceSwitch = ({ onChangeData }) => {
  const { data: val } = useUserDetailsQuery({
    select: (data) => data.hasMatchesSlightlyAway,
    notifyOnChangeProps: ['data'],
    onSuccess: (data) => setHasMatchesSlightlyAway(data),
  });

  console.log(val);

  const [hasMatchesSlightlyAway, setHasMatchesSlightlyAway] = useState(val);

  const togglePreference = (val: boolean) => {
    setHasMatchesSlightlyAway(val);
    onChangeData({ hasMatchesSlightlyAway: val });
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
