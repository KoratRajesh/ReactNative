import {
  BackWithShaftIcon,
  BirthdayIcon,
  Divider,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { colors, dimensions } from '@foundation';
import { SetAdvancedFiltersPayload } from '@api/v1/matches/types';
import {
  useAdvancedFilterResetMutation,
  useSchmoozedYouMatchesV2,
  useSYSetAdvancedFiltersMutation,
} from '@hooks';
import { convertKeysToCamel } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AISearchField from './components/AISearchField';
import {
  DistanceField,
  MultiSelectField,
  RangeSliderField,
} from './components';
import styles from './styles';
import { Props } from './types';
import { useFetchInitData } from '@hooks';
import { inchesToFeetAndInches } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/utils';
import { AdvancedFilters } from '@api/v5/matches/types';

const MIN_AGE = 18;
const MAX_AGE = 45;
const MIN_HEIGHT_INCHES = 36;
const MAX_HEIGHT_INCHES = 84;
const MAX_DISTANCE_KM = 120;
const MIN_DISTANCE_KM = 5;
const ALLOW_BEYOND_MAX_DISTANCE = true;

const defaultFilters: AdvancedFilters = {
  minAge: MIN_AGE,
  maxAge: MAX_AGE,
  minHeightInches: MIN_HEIGHT_INCHES,
  maxHeightInches: MAX_HEIGHT_INCHES,
  allowBeyondMaxDistance: ALLOW_BEYOND_MAX_DISTANCE,
  maxDistanceKm: MAX_DISTANCE_KM,
  religiousBelief: [],
  datingIntentions: [],
  smokingHabit: [],
  drinkingHabit: [],
  languages: [],
};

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

  const { data: filterConfig } = useFetchInitData({
    select: (data) => data.syAdvancedFilterConfig,
  });

  const { mutateAsync: setAdvancedFilters } = useSYSetAdvancedFiltersMutation({
    onSuccess: () => {
      console.log('==> SY Filters updated successfully');
    },
  });
  const { mutate: resetAdvancedFilters } = useAdvancedFilterResetMutation({});
  const { data: advancedFilters } = useSchmoozedYouMatchesV2({
    select: (data) => data.advancedFilters,
  });

  const [localFilters, setLocalFilters] = useState<AdvancedFilters>(
    advancedFilters ?? defaultFilters
  );

  useEffect(() => {
    if (advancedFilters) {
      setLocalFilters(advancedFilters);
    }
  }, [advancedFilters]);

  const onPressUnlock = useCallback(async () => {
    try {
      // Wait for the API response before proceeding
      await setAdvancedFilters({
        payload: convertKeysToCamel(localFilters) as SetAdvancedFiltersPayload,
      });

      // After successful API response, set refetch condition
      // This will trigger the SY API call with app_requested_refresh=true
      primitiveStorage.set(MetaInfoStorageKeys.SYRefetchCondition, 'refetch');

      // Wait a bit for the refetch to be triggered
      setTimeout(() => {
        navigation.goBack();
      }, 400);
    } catch (error) {
      console.error('[AdvancedFilters] Error updating filters:', error);
    }
  }, [localFilters, setAdvancedFilters, navigation]);

  const [isSaveChangesModalVisible, setIsSaveChangesModalVisible] =
    useState(false);

  const hasChange = useMemo(() => {
    return JSON.stringify(localFilters) !== JSON.stringify(defaultFilters);
  }, [localFilters]);

  const allowBackActionRef = useRef<boolean>(false);
  const onPressBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (
        e.data.action.type === 'GO_BACK' &&
        !allowBackActionRef.current &&
        hasChange
      ) {
        e.preventDefault();
        setIsSaveChangesModalVisible(true);
      }
    });
    return listener;
  }, [hasChange, navigation]);

  const updateAgeRange = useCallback((value: [number, number]) => {
    setLocalFilters((prev) => ({
      ...prev,
      minAge: value[0],
      maxAge: value[1],
    }));
  }, []);

  const updateHeightRange = useCallback((value: [number, number]) => {
    setLocalFilters((prev) => ({
      ...prev,
      minHeightInches: value[0],
      maxHeightInches: value[1],
    }));
  }, []);

  const updateDistance = useCallback((value: number) => {
    setLocalFilters((prev) => ({
      ...prev,
      maxDistanceKm: value,
    }));
  }, []);

  const updateDatingIntentions = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      datingIntentions: value,
    }));
  }, []);

  const updateAllowBeyondMaxDistance = useCallback((value: boolean) => {
    setLocalFilters((prev) => ({
      ...prev,
      allowBeyondMaxDistance: value,
    }));
  }, []);

  const updateSmokingHabit = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      smokingHabit: value,
    }));
  }, []);

  const updateDrinkingHabit = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      drinkingHabit: value,
    }));
  }, []);

  const updateLanguages = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      languages: value,
    }));
  }, []);

  const updateReligiousBelief = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      religiousBelief: value,
    }));
  }, []);

  const formatHeight = useCallback(
    (value: number) => inchesToFeetAndInches(value),
    []
  );

  const onPressReset = useCallback(() => {
    resetAdvancedFilters({});
    setLocalFilters(defaultFilters);
  }, [resetAdvancedFilters]);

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
          <Pressable style={styles.resetButton} onPress={onPressReset}>
            <StyledText
              style={{
                color: hasChange
                  ? colors.primary.yaleBlue
                  : colors.typography.blueDisabled,
              }}
            >
              Reset
            </StyledText>
          </Pressable>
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
            <RangeSliderField
              showCustomLabels
              icon={<BirthdayIcon size={18} />}
              max={MAX_AGE}
              min={MIN_AGE}
              title="What’s their age?"
              initialValue={
                localFilters.minAge && localFilters.maxAge
                  ? [localFilters.minAge, localFilters.maxAge]
                  : undefined
              }
              onChange={updateAgeRange}
            />
            <Divider />
            <RangeSliderField
              formatLabel={formatHeight}
              iconSource={require('@images/user-profile-edit-screen/height.webp')}
              max={MAX_HEIGHT_INCHES}
              min={MIN_HEIGHT_INCHES}
              title="What’s their height?"
              initialValue={
                localFilters.minHeightInches && localFilters.maxHeightInches
                  ? [localFilters.minHeightInches, localFilters.maxHeightInches]
                  : undefined
              }
              onChange={updateHeightRange}
            />
            <Divider />
            <DistanceField
              initialValue={localFilters.maxDistanceKm}
              maxDistance={MAX_DISTANCE_KM}
              minDistance={MIN_DISTANCE_KM}
              isAllowBeyondMaxDistance={
                localFilters.allowBeyondMaxDistance ?? ALLOW_BEYOND_MAX_DISTANCE
              }
              onAllowBeyondMaxDistance={updateAllowBeyondMaxDistance}
              onChange={updateDistance}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="datingIntentions"
              choices={filterConfig?.datingIntentionsChoices || []}
              icon={require('@images/user-profile-edit-screen/dating-intention.webp')}
              initialValue={localFilters.datingIntentions}
              title="What's their dating goal?"
              onChange={updateDatingIntentions}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="smokingHabit"
              choices={filterConfig?.smokingHabitChoices || []}
              icon={require('@images/user-profile-edit-screen/smoking.webp')}
              initialValue={localFilters.smokingHabit}
              title="Do they smoke?"
              onChange={updateSmokingHabit}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="drinkingHabit"
              choices={filterConfig?.drinkingHabitChoices || []}
              icon={require('@images/user-profile-edit-screen/drinking.webp')}
              initialValue={localFilters.drinkingHabit}
              title="Do they drink?"
              onChange={updateDrinkingHabit}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="languages"
              choices={filterConfig?.languagesChoices || []}
              icon={require('@images/user-profile-edit-screen/language.webp')}
              initialValue={localFilters.languages}
              title="Which languages do they speak?"
              onChange={updateLanguages}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="religiousBeliefs"
              choices={filterConfig?.religiousBeliefChoices || []}
              icon={require('@images/user-profile-edit-screen/religious-beliefs.webp')}
              initialValue={localFilters.religiousBelief}
              title="What's their religious beliefs?"
              onChange={updateReligiousBelief}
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
            onPressNo={() => {
              allowBackActionRef.current = true;
              setIsSaveChangesModalVisible(false);
            }}
            onPressYes={() => {
              allowBackActionRef.current = true;
              setIsSaveChangesModalVisible(false);
              // onPressUnlock();
            }}
          />
        </Suspense>
      </Modal>
    </>
  );
};

export default AdvancedFiltersScreen;
