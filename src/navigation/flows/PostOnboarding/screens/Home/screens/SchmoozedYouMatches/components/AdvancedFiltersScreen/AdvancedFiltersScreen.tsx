import {
  BackIcon,
  BaseButton,
  Divider,
  OutlinedText,
  ScreenFrame,
} from '@components';
import { ScrollView, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

import AISearchField from './components/AISearchField';
import AgeRangeField from './components/AgeRangeField';
import DatingGoalField from './components/DatingGoalField';
import DistanceField from './components/DistanceField';
import DrinkingField from './components/DrinkingField';
import HeightField from './components/HeightField';
import LanguageField from './components/LanguageField';
import ReligionField from './components/ReligionField';
import { SetAdvancedFiltersPayload } from '@api/v1/matches/types';
import SmokingField from './components/SmokingField';
import { useSYSetAdvancedFiltersMutation } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

const AdvancedFiltersScreen = ({ navigation }) => {
  const { top, bottom } = useSafeAreaInsets();
  const { mutate: setAdvancedFilters } = useSYSetAdvancedFiltersMutation({});
  const [localFilters, setLocalFilters] = useState<SetAdvancedFiltersPayload>({
    payload: {
      min_age: 18,
      max_age: 45,
      min_height_cm: 150,
      max_height_cm: 190,
      min_distance_km: 10,
      max_distance_km: 100,
      dating_intentions: [],
      smoking_habit: [],
      drinking_habit: [],
      languages: [],
      religious_belief: [],
    },
  });
  return (
    <ScreenFrame>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          gap: 12,
          paddingBottom: Math.max(bottom, dimensions[12]),
        }}
        style={{
          marginHorizontal: dimensions[4],
        }}
      >
        <View
          style={{
            paddingTop: Math.max(top, dimensions[12]),
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              gap: dimensions[4],
              marginBottom: dimensions[4],
            }}
          >
            <BackIcon color={colors.primary.yaleBlue} />
            <OutlinedText>Filter your likes</OutlinedText>
          </View>
          <View
            style={{
              backgroundColor: colors.common.white,
              padding: dimensions[5],
              gap: dimensions[4],
              borderRadius: borderRadii.lg,
            }}
          >
            <AISearchField
              onPressSearch={() => {
                navigation.navigate('AISchmoozedYouSearch');
              }}
            />
            <Divider />
            <AgeRangeField
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: {
                    ...localFilters.payload,
                    min_age: value[0],
                    max_age: value[1],
                  },
                })
              }
            />
            <Divider />
            <HeightField
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: {
                    ...localFilters.payload,
                    min_height_cm: value[0],
                    max_height_cm: value[1],
                  },
                })
              }
            />
            <Divider />
            <DistanceField
              onChange={(value) => {
                setLocalFilters({
                  ...localFilters,
                  payload: {
                    ...localFilters.payload,
                    max_distance_km: value,
                  },
                });
              }}
            />
            <Divider />
            <DatingGoalField
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: {
                    ...localFilters.payload,
                    dating_intentions: value,
                  },
                })
              }
            />
            <Divider />
            <SmokingField
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: { ...localFilters.payload, smoking_habit: value },
                })
              }
            />
            <Divider />
            <DrinkingField
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: { ...localFilters.payload, drinking_habit: value },
                })
              }
            />
            <Divider />
            <LanguageField
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: { ...localFilters.payload, languages: value },
                })
              }
            />
            <Divider />
            <ReligionField
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: { ...localFilters.payload, religious_belief: value },
                })
              }
            />
          </View>
        </View>
        <BaseButton
          label="Apply filters"
          size="lg"
          onPress={() => {
            console.log('localFilters', localFilters);
            setAdvancedFilters(localFilters);
          }}
        />
      </ScrollView>
    </ScreenFrame>
  );
};

export default AdvancedFiltersScreen;
