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
import { colors, dimensions } from '@foundation';
import { SetAdvancedFiltersPayload } from '@api/v1/matches/types';
import { useSYSetAdvancedFiltersMutation, useUserDetailsQuery } from '@hooks';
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

const MAX_AGE = 45;
const MIN_AGE = 18;
const MAX_HEIGHT_INCHES = 84;
const MIN_HEIGHT_INCHES = 36;
const MAX_DISTANCE_KM = 120;
const MIN_DISTANCE_KM = 5;
const ALLOW_BEYOND_MAX_DISTANCE = true;

const getDefaultFilters = (minAge = 20, maxAge = 25) => ({
  min_age: minAge,
  max_age: maxAge,
  min_height_inches: MIN_HEIGHT_INCHES,
  max_height_inches: MAX_HEIGHT_INCHES,
  max_distance_km: MAX_DISTANCE_KM,
  dating_intentions: [],
  smoking_habit: [],
  drinking_habit: [],
  languages: [],
  religious_belief: [],
  allow_beyond_max_distance: ALLOW_BEYOND_MAX_DISTANCE,
});

const SaveYourChangesModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.SaveYourChangesModal,
  }))
);

const AdvancedFiltersScreen = ({ navigation }: Props) => {
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      matchWithMaxAge: data.matchWithMaxAge,
      matchWithMinAge: data.matchWithMinAge,
    }),
  });
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[14]),
  };

  const { data: filterConfig } = useFetchInitData({
    select: (data) => data.syAdvancedFilterConfig,
  });

  const { mutate: setAdvancedFilters } = useSYSetAdvancedFiltersMutation({});
  const [localFilters, setLocalFilters] = useState<SetAdvancedFiltersPayload>({
    payload: getDefaultFilters(
      userDetails?.matchWithMinAge,
      userDetails?.matchWithMaxAge
    ),
  });

  const onPressUnlock = useCallback(() => {
    setAdvancedFilters(localFilters);
  }, [localFilters, setAdvancedFilters]);

  const [isSaveChangesModalVisible, setIsSaveChangesModalVisible] =
    useState(false);

  const hasChange = useMemo(() => {
    const currentDefaults = getDefaultFilters(
      userDetails?.matchWithMinAge,
      userDetails?.matchWithMaxAge
    );
    return (
      JSON.stringify(localFilters.payload) !== JSON.stringify(currentDefaults)
    );
  }, [
    localFilters.payload,
    userDetails?.matchWithMinAge,
    userDetails?.matchWithMaxAge,
  ]);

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
      payload: {
        ...prev.payload,
        min_age: value[0],
        max_age: value[1],
      },
    }));
  }, []);

  const updateHeightRange = useCallback((value: [number, number]) => {
    setLocalFilters((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        min_height_inches: value[0],
        max_height_inches: value[1],
      },
    }));
  }, []);

  const updateDistance = useCallback((value: number) => {
    setLocalFilters((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        max_distance_km: value,
      },
    }));
  }, []);

  const updateDatingIntentions = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        dating_intentions: value,
      },
    }));
  }, []);

  const updateAllowBeyondMaxDistance = useCallback((value: boolean) => {
    setLocalFilters((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        allow_beyond_max_distance: value,
      },
    }));
  }, []);

  const updateSmokingHabit = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        smoking_habit: value,
      },
    }));
  }, []);

  const updateDrinkingHabit = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        drinking_habit: value,
      },
    }));
  }, []);

  const updateLanguages = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        languages: value,
      },
    }));
  }, []);

  const updateReligiousBelief = useCallback((value: string[]) => {
    setLocalFilters((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        religious_belief: value,
      },
    }));
  }, []);

  const formatHeight = useCallback(
    (value: number) => inchesToFeetAndInches(value),
    []
  );

  const onPressReset = useCallback(() => {
    setLocalFilters({
      payload: getDefaultFilters(
        userDetails?.matchWithMinAge,
        userDetails?.matchWithMaxAge
      ),
    });
  }, [userDetails?.matchWithMinAge, userDetails?.matchWithMaxAge]);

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
                localFilters.payload.min_age && localFilters.payload.max_age
                  ? [localFilters.payload.min_age, localFilters.payload.max_age]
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
                localFilters.payload.min_height_inches &&
                localFilters.payload.max_height_inches
                  ? [
                      localFilters.payload.min_height_inches,
                      localFilters.payload.max_height_inches,
                    ]
                  : undefined
              }
              onChange={updateHeightRange}
            />
            <Divider />
            <DistanceField
              maxDistance={MAX_DISTANCE_KM}
              minDistance={MIN_DISTANCE_KM}
              initialValue={
                localFilters.payload.max_distance_km ?? MAX_DISTANCE_KM
              }
              isAllowBeyondMaxDistance={
                localFilters.payload.allow_beyond_max_distance ??
                ALLOW_BEYOND_MAX_DISTANCE
              }
              onAllowBeyondMaxDistance={updateAllowBeyondMaxDistance}
              onChange={updateDistance}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="datingIntentions"
              choices={filterConfig?.datingIntentionsChoices || []}
              icon={require('@images/user-profile-edit-screen/dating-intention.webp')}
              initialValue={localFilters.payload.dating_intentions}
              title="What's their dating goal?"
              onChange={updateDatingIntentions}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="smokingHabit"
              choices={filterConfig?.smokingHabitChoices || []}
              icon={require('@images/user-profile-edit-screen/smoking.webp')}
              initialValue={localFilters.payload.smoking_habit}
              title="Do they smoke?"
              onChange={updateSmokingHabit}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="drinkingHabit"
              choices={filterConfig?.drinkingHabitChoices || []}
              icon={require('@images/user-profile-edit-screen/drinking.webp')}
              initialValue={localFilters.payload.drinking_habit}
              title="Do they drink?"
              onChange={updateDrinkingHabit}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="languages"
              choices={filterConfig?.languagesChoices || []}
              icon={require('@images/user-profile-edit-screen/language.webp')}
              initialValue={localFilters.payload.languages}
              title="Which languages do they speak?"
              onChange={updateLanguages}
            />
            <Divider />
            <MultiSelectField
              bottomSheetName="religiousBeliefs"
              choices={filterConfig?.religiousBeliefChoices || []}
              icon={require('@images/user-profile-edit-screen/religious-beliefs.webp')}
              initialValue={localFilters.payload.religious_belief}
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
