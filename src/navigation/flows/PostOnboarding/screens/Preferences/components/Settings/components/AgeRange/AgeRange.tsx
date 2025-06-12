import { useState } from 'react';
// import { View } from 'react-native';
import Constants from 'expo-constants';

// import { RangeSlider, StyledText, Switch } from '@components';

import { useUserDetailsQuery } from '@hooks';
import AgeRange from '@navigation/flows/Common/ScreenWrappers/MatchPreferencesWrapper/components/AgeRange';

// import styles from './styles';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;

const AgeRangePref = ({ onChangeData, setSwipeEnabled }) => {
  const { data: val } = useUserDetailsQuery({
    select: (data) => data.hasExpandedMatchesBracket,
    notifyOnChangeProps: ['data'],
    onSuccess: (data) => setHasExpandedMatchesBracket(data),
  });

  const [hasExpandedMatchesBracket, setHasExpandedMatchesBracket] =
    useState(val);

  const togglePreference = (val: boolean) => {
    // mutate({ hasExpandedMatchesBracket });
    setHasExpandedMatchesBracket(val);
    onChangeData({ hasExpandedMatchesBracket: val });
  };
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

  const updateAgeRange = (minAge: number, maxAge: number) => {
    setAgeRange((range) => {
      if (range[0] === minAge && range[1] === maxAge) {
        return range;
      }

      return [minAge, maxAge];
    });

    onChangeData({
      matchWithMaxAge: maxAge,
      matchWithMinAge: minAge,
    });
  };
  return (
    <AgeRange
      hasExpandedMatchesBracket={hasExpandedMatchesBracket}
      onboarding={false}
      setSwipeEnabled={setSwipeEnabled}
      togglePreference={togglePreference}
      value={ageRange}
      onChange={updateAgeRange}
    />
  );
};

export default AgeRangePref;
