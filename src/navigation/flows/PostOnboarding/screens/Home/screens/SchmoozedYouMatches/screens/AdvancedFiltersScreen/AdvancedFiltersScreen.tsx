import {
  BackWithShaftIcon,
  Divider,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { Modal, ScrollView, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { SetAdvancedFiltersPayload } from '@api/v1/matches/types';
import { useSYSetAdvancedFiltersMutation } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { lazy, Suspense, useCallback, useState } from 'react';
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
import { Props } from './types';

const SaveYourChangesModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.SaveYourChangesModal,
  }))
);

const AdvancedFiltersScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[14]),
  };

  const { mutate: setAdvancedFilters } = useSYSetAdvancedFiltersMutation({});
  const [localFilters, setLocalFilters] = useState<SetAdvancedFiltersPayload>({
    payload: {
      min_age: 20,
      max_age: 25,
      min_height_cm: 140,
      max_height_cm: 170,
      min_distance_km: 10,
      max_distance_km: 60,
      dating_intentions: ['Keep it casual'],
      smoking_habit: [],
      drinking_habit: [],
      languages: [],
      religious_belief: [],
    },
  });

  const onPressUnlock = () => {
    console.log('===>> localFilters', localFilters);
    setAdvancedFilters(localFilters);
    // navigation.navigate('FilteredAllProfiles');
  };

  const onPressBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const [isSaveChangesModalVisible, setIsSaveChangesModalVisible] =
    useState(false);

  return (
    <>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.typography.vampireBlack}
                strokeWidth={2}
              />
            }
            onPress={onPressBack}
          />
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
                navigation.navigate('AISchmoozedYouSearch', {
                  source: 'GLOBAL',
                  sourceForEvent: 'CTA',
                });
              }}
            />
            <Divider />
            <AgeRangeField
              initialValue={
                localFilters.payload.min_age && localFilters.payload.max_age
                  ? [localFilters.payload.min_age, localFilters.payload.max_age]
                  : undefined
              }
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
              initialValue={
                localFilters.payload.min_height_cm &&
                localFilters.payload.max_height_cm
                  ? [
                      localFilters.payload.min_height_cm,
                      localFilters.payload.max_height_cm,
                    ]
                  : undefined
              }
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
              initialValue={localFilters.payload.max_distance_km}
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
              initialValue={localFilters.payload.dating_intentions}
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
              initialValue={localFilters.payload.smoking_habit}
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: { ...localFilters.payload, smoking_habit: value },
                })
              }
            />
            <Divider />
            <DrinkingField
              initialValue={localFilters.payload.drinking_habit}
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: { ...localFilters.payload, drinking_habit: value },
                })
              }
            />
            <Divider />
            <LanguageField
              initialValue={localFilters.payload.languages}
              onChange={(value) =>
                setLocalFilters({
                  ...localFilters,
                  payload: { ...localFilters.payload, languages: value },
                })
              }
            />
            <Divider />
            <ReligionField
              initialValue={localFilters.payload.religious_belief}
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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isSaveChangesModalVisible}
      >
        <Suspense fallback={<View />}>
          <SaveYourChangesModal
            onClose={() => setIsSaveChangesModalVisible(false)}
            onPressNo={() => setIsSaveChangesModalVisible(false)}
            onPressYes={() => setIsSaveChangesModalVisible(false)}
          />
        </Suspense>
      </Modal>
    </>
  );
};

export default AdvancedFiltersScreen;
