import { Dimensions, View } from 'react-native';
import Constants from 'expo-constants';
import { HighlightedText, Show, StyledText, Switch } from '@components';

import styles from './styles';

import type { Props } from './types';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import { borderRadii, colors } from '@foundation';
import { useEffect, useState } from 'react';
import Tip from '@components/oasis/Tooltip/Tip';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;
const AgeRange = ({
  value,
  onChange,
  onboarding = true,
  hasExpandedMatchesBracket,
  togglePreference,
  setSwipeEnabled,
}: Props) => {
  const [low, setLow] = useState(value[0]);
  const [high, setHigh] = useState(value[1]);
  const [isLabelVisible, setIsLabelVisible] = useState(false);

  const updateSwipeEnabled = (enabled: boolean) => {
    if (setSwipeEnabled) {
      setSwipeEnabled(enabled);
    }
  };

  const { data: userData } = useUserDetailsQuery();
  const [showWarning, setShowWarning] = useState(false);
  const [warningText, setWarningText] = useState('');
  const age = (userData ? getAge(userData?.dob) : 0) ?? 0;

  useEffect(() => {
    const gapFromUserMin = Math.abs(age - low);
    const gapFromUserMax = Math.abs(high - age);
    const ageRange = high - low;
    if (gapFromUserMin > 7 || gapFromUserMax > 7) {
      setWarningText(
        `You're ${age} but you’re looking for ${low}–${high}? Set age near ${age} for safer matches.`
      );
      setShowWarning(true);
    } else if (ageRange > 7) {
      setWarningText(
        `You’re looking for ${low}–${high}? Age range is too wide for quality matching`
      );
      setShowWarning(true);
    } else {
      setShowWarning(false);
    }
  }, [age, high, low]);

  return (
    <View style={styles.wrapper}>
      <StyledText
        style={{ color: colors.typography.vampireBlack }}
        variant="h4"
      >
        Age Range
      </StyledText>
      <View style={styles.sliderView}>
        <StyledText style={styles.recommendText} variant="b1-m">
          Between{' '}
          <StyledText
            style={[styles.recommendText, { color: colors.primary.yaleBlue }]}
            variant="b1-m"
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
            backgroundColor: colors.primary.yaleBlue,
          }}
          trackStyle={{
            height: 8,
            backgroundColor: onboarding
              ? colors.common.white
              : colors.monoVariants.chillGrey_2,
            borderRadius: borderRadii['lg'],
          }}
          onValuesChangeFinish={(values) => {
            updateSwipeEnabled(true);
            setIsLabelVisible(false);
            setLow(values[0]);
            setHigh(values[1]);
            onChange(values[0], values[1]);
          }}
          onValuesChangeStart={() => {
            updateSwipeEnabled(false);
            setIsLabelVisible(true);
          }}
        />
      </View>
      <Show when={showWarning}>
        <View style={styles.wideAgeRangeWrap}>
          <Tip
            size={8}
            color={
              onboarding
                ? colors.greenShades.gShadesGreen_10
                : colors.semantics.cinnamonRedRed_3
            }
          />
          <View
            style={[
              styles.wideAgeRangeInfo,
              {
                backgroundColor: onboarding
                  ? colors.greenShades.gShadesGreen_10
                  : colors.semantics.cinnamonRedRed_3,
              },
            ]}
          >
            <FastImage
              resizeMode="cover"
              source={require('@images/chat-list-screen/catfish-report.webp')}
              style={styles.reportIcon}
            />
            <HighlightedText
              color={colors.primary.yaleBlue}
              colorVariant="b2-m"
              coloredWords={[`${age}`, `${low}–${high}`]}
              style={{ flex: 1 }}
              text={warningText}
              variant="b2-m"
            />
          </View>
        </View>
      </Show>
      {!onboarding && togglePreference ? (
        <View style={styles.switchView}>
          <View style={styles.textContainer}>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="b2-m"
            >
              See people 2 years either side if I run out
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
