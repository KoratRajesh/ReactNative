import { Dimensions, View } from 'react-native';
import Constants from 'expo-constants';
import { StyledText, Switch } from '@components';

import styles from './styles';

import type { Props } from './types';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import { borderRadii, colors } from '@foundation';
import { useState } from 'react';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;
const AgeRange = ({
  value,
  onChange,
  onboarding = true,
  hasExpandedMatchesBracket,
  togglePreference,
}: Props) => {
  const [low, setLow] = useState(value[0]);
  const [high, setHigh] = useState(value[1]);
  const [isLabelVisible, setIsLabelVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      <StyledText
        style={{ color: colors._newColors.typography.vampireBlack }}
        variant="h4"
      >
        Age Range
      </StyledText>
      <View style={styles.sliderView}>
        <StyledText style={styles.recommendText} variant="b1-m">
          Between{' '}
          <StyledText
            variant="b1-m"
            style={[
              styles.recommendText,
              { color: colors._newColors.primary.yaleBlue },
            ]}
          >
            {`${low} & ${high}`}
          </StyledText>
        </StyledText>
        <MultiSlider
          enableLabel
          enabledOne
          enabledTwo
          isMarkersSeparated
          allowOverlap={false}
          containerStyle={{ height: 40 }}
          markerOffsetY={4}
          max={MAX_AGE}
          min={MIN_AGE}
          minMarkerOverlapDistance={low === 18 || high === 45 ? 50 : 50}
          sliderLength={Dimensions.get('screen').width - 80}
          values={[low, high]}
          customLabel={(props) => {
            const {
              oneMarkerLeftPosition,
              twoMarkerLeftPosition,
              oneMarkerValue,
              twoMarkerValue,
            } = props;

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
                          opacity: isLabelVisible ? 1 : 0,
                        },
                      ]}
                    >
                      <StyledText style={styles.sliderLabelText} variant="b2-m">
                        {oneMarkerValue}
                      </StyledText>
                    </View>
                  )}

                {Number.isFinite(twoMarkerLeftPosition) &&
                  Number.isFinite(twoMarkerValue) && (
                    <View
                      style={[
                        styles.sliderLabel,
                        {
                          left: twoMarkerLeftPosition - width / 2 + 10,
                          opacity: isLabelVisible ? 1 : 0,
                        },
                      ]}
                    >
                      <StyledText style={styles.sliderLabelText} variant="b2-m">
                        {twoMarkerValue}
                      </StyledText>
                    </View>
                  )}
              </View>
            );
          }}
          customMarkerLeft={() => {
            return <View style={styles.customMarker} />;
          }}
          customMarkerRight={() => {
            return <View style={styles.customMarker} />;
          }}
          selectedStyle={{
            backgroundColor: colors._newColors.primary.yaleBlue,
          }}
          trackStyle={{
            height: 8,
            backgroundColor: onboarding
              ? colors._newColors.common.white
              : colors._newColors.monoVariants.chillGrey_2,
            borderRadius: borderRadii['lg'],
          }}
          onValuesChangeStart={() => setIsLabelVisible(true)}
          onValuesChangeFinish={(values) => {
            setIsLabelVisible(false);
            setLow(values[0]);
            setHigh(values[1]);
            onChange(values[0], values[1]);
          }}
        />
      </View>
      {!onboarding && togglePreference ? (
        <View style={styles.switchView}>
          <View style={styles.textContainer}>
            <StyledText
              style={{ color: colors._newColors.typography.onyx }}
              variant="b2-m"
            >
              See people 2 years either side if i ran out
            </StyledText>
          </View>
          <Switch
            isSelected={!!hasExpandedMatchesBracket}
            variant="experimental"
            onChange={togglePreference}
          />
        </View>
      ) : null}
    </View>
  );
};

export default AgeRange;
