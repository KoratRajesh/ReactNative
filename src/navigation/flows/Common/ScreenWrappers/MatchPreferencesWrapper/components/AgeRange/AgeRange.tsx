import { HighlightedText, Show, StyledText, Switch } from '@components';
import Constants from 'expo-constants';
import { Dimensions, View } from 'react-native';

import styles from './styles';

import { FlowName } from '@api/v1/auth/types';
import Tip from '@components/oasis/Tooltip/Tip';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import { getAge } from '@utils';
import { useEffect, useState } from 'react';
import type { Props } from './types';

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
  const isAdUser =
    userData?.flowName === FlowName.EXPLORE_MODE ||
    userData?.flowName === FlowName.LOW_EFFORT;
  const [showWarning, setShowWarning] = useState(false);
  const [warningText, setWarningText] = useState('');
  const age = (userData ? getAge(userData?.dob) : 0) ?? 0;

  useEffect(() => {
    const isWideRange = high - low > 8;
    const isAgeGap = age < low - 7 || age > high + 7;
    if (isWideRange) {
      setWarningText(
        `Looking for ${low}–${high} age range? Seems too wide for quality matching.`
      );
      setShowWarning(true);
    } else if (isAgeGap) {
      setWarningText(
        `You're ${age} but want someone ${low}+? Try a smaller age gap to match safer.`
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
        variant={isAdUser ? 'h2' : 'h4'}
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
              coloredWords={[`${age}`, `${low}–${high}`, `${low}`]}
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
