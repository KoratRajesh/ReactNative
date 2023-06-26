import { ReactNode } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import { GenderCard } from '@components';

import styles from './styles';

import type { Props } from './types';
import type { Gender } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

const genders: Record<string, Gender> =
  Constants.expoConfig?.extra?.userMatchGenders;

const GenderList = ({ value, onToggle }: Props) => {
  const renderedGenders: ReactNode[] = [];
  for (const genderLabel in genders) {
    const genderValue = genders[genderLabel];
    const toggleGender = () => {
      onToggle(genderValue);
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingDatingPreferences,
        eventName: `${genderValue} Button`,
        properties: { selected: value.has(genderValue) },
      });
    };

    renderedGenders.push(
      <GenderCard
        key={genderLabel}
        gender={genderValue}
        isSelected={value.has(genderValue)}
        onChange={toggleGender}
      />
    );
  }

  return <View style={styles.wrapper}>{renderedGenders}</View>;
};

export default GenderList;
