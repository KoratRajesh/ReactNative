import {
  BackWithShaftIcon,
  Divider,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
} from '@components';
import { ScrollView, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { SetAdvancedFiltersPayload } from '@api/v1/matches/types';
import { useSYSetAdvancedFiltersMutation } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import AISearchField from './components/AISearchField';
import {
  AgeRangeField,
  DatingGoalField,
  DistanceField,
  DrinkingField,
  HeightField,
  LanguageField,
  ReligionField,
  SmokingField,
} from './components';
import styles from './styles';
const AdvancedFiltersScreen = ({ navigation }) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[14]),
  };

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

  const onPressUnlock = () => {
    console.log('localFilters', localFilters);
    setAdvancedFilters(localFilters);
    // navigation.navigate('UnlockAdvancedFilters');
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <BackWithShaftIcon color={colors.primary.yaleBlue} strokeWidth={1.6} />
        <OutlinedText>Filter your likes</OutlinedText>
      </View>
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <View style={styles.filtersWrap}>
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
      </ScrollView>
      <View style={styles.buttonWrap}>
        <PrimaryButton
          label="Unlock Advanced filters"
          onPress={onPressUnlock}
        />
      </View>
    </ScreenFrame>
  );
};

export default AdvancedFiltersScreen;
