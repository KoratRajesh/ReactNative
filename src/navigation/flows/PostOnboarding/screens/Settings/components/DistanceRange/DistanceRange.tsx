import { useState } from 'react';
import { Dimensions, View } from 'react-native';
import Constants from 'expo-constants';

import { StyledText, Switch } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { borderRadii, colors } from '@foundation';
import MultiSlider from '@ptomasroos/react-native-multi-slider';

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
      <MultiSlider
        enableLabel
        enabledOne
        enabledTwo
        isMarkersSeparated
        allowOverlap={false}
        containerStyle={{ height: 40 }}
        markerOffsetY={4}
        max={MAX_DIST}
        min={MIN_DIST}
        sliderLength={Dimensions.get('screen').width - 80 - 20}
        values={[distance!]}
        customLabel={(props) => {
          const { oneMarkerLeftPosition, oneMarkerValue } = props;

          const width = 40;
          return (
            <View style={{ position: 'relative' }}>
              {Number.isFinite(oneMarkerLeftPosition) &&
                Number.isFinite(oneMarkerValue) && (
                  <View
                    style={[
                      styles.sliderLabel,
                      {
                        left: oneMarkerLeftPosition - width / 2 + 6,
                      },
                    ]}
                  >
                    <StyledText style={styles.sliderLabelText}>
                      {oneMarkerValue}
                    </StyledText>
                  </View>
                )}
            </View>
          );
        }}
        customMarkerLeft={() => {
          return <View style={styles.customMarker} />;
        }}
        selectedStyle={{
          backgroundColor: colors.deepDarkBlue,
        }}
        trackStyle={{
          height: 8,
          backgroundColor: colors.chillGrey3,
          borderRadius: borderRadii['lg'],
        }}
        onValuesChangeFinish={(values) => {
          updateDistance(values[0]);
        }}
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
/**
 
      <MultiSlider
        enableLabel
        enabledOne
        enabledTwo
        isMarkersSeparated
        allowOverlap={false}
        containerStyle={{ height: 40 }}
        markerOffsetY={4}
        max={MAX_DIST}
        min={MIN_DIST}
        sliderLength={Dimensions.get('screen').width - 80}
        values={[distance!]}
        customLabel={(props) => {
          const { oneMarkerLeftPosition, oneMarkerValue } = props;

          const width = 40;
          return (
            <View style={{ position: 'relative' }}>
              {Number.isFinite(oneMarkerLeftPosition) &&
                Number.isFinite(oneMarkerValue) && (
                  <View
                    style={[
                      styles.sliderLabel,
                      {
                        left: oneMarkerLeftPosition - width / 2 + 10,
                      },
                    ]}
                  >
                    <StyledText style={styles.sliderLabelText}>
                      {oneMarkerValue}
                    </StyledText>
                  </View>
                )}
            </View>
          );
        }}
        customMarkerLeft={() => {
          return <View style={styles.customMarker} />;
        }}
        selectedStyle={{
          backgroundColor: colors.deepDarkBlue,
        }}
        trackStyle={{
          height: 8,
          backgroundColor: colors.chillGrey3,
          borderRadius: borderRadii['lg'],
        }}
        onValuesChangeFinish={(values) => {
          updateDistance(values[0]);
        }}
      />
 */
