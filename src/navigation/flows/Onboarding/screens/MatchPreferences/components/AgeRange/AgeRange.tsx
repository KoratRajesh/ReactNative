import { View } from 'react-native';
import Constants from 'expo-constants';
import { RangeSlider, StyledText, Switch } from '@components';

import styles from './styles';

import type { Props } from './types';
import { Image } from 'expo-image';
import { colors } from '@foundation';
const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;
const AgeRange = ({
  value,
  onChange,
  onboarding = true,
  hasExpandedMatchesBracket,
  togglePreference,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="b1-m">Age Range</StyledText>
      {onboarding ? (
        <View style={styles.recommendView}>
          <View style={styles.butterflyView}>
            <Image
              source={require('@images/common/butterfly.webp')}
              style={styles.image}
            />
          </View>
          <StyledText style={styles.recommendText} variant="c1">
            Our recommend age range️ for you!
          </StyledText>
        </View>
      ) : null}
      <View style={styles.sliderView}>
        <StyledText
          style={{ color: colors.onyxBlue, marginBottom: 4 }}
          variant="b-ultra"
        >{`Between ${value[0]} and ${value[1]}`}</StyledText>
        <RangeSlider
          initialEnd={value[1]}
          initialStart={value[0]}
          max={MAX_AGE}
          min={MIN_AGE}
          onChange={onChange}
        />
      </View>
      {!onboarding && togglePreference ? (
        <View style={styles.switchView}>
          <View style={styles.textContainer}>
            <StyledText variant="b2-m">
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
