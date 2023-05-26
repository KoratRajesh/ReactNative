import { useState } from 'react';
// import { View } from 'react-native';
import Constants from 'expo-constants';

// import { RangeSlider, StyledText, Switch } from '@components';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useToast } from '@providers';

import { debounce } from '@utils';

// import styles from './styles';
import AgeRange from '@navigation/flows/Onboarding/screens/MatchPreferences/components/AgeRange/AgeRange';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;

const AgeRangePref = () => {
  const { data: hasExpandedMatchesBracket = false } = useUserDetailsQuery({
    select: (data) => data.hasExpandedMatchesBracket,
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

  const togglePreference = (hasExpandedMatchesBracket: boolean) => {
    mutate({ hasExpandedMatchesBracket });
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
    <AgeRange
      hasExpandedMatchesBracket={hasExpandedMatchesBracket}
      onboarding={false}
      togglePreference={togglePreference}
      value={ageRange}
      onChange={updateAgeRange}
    />
  );
};

export default AgeRangePref;
