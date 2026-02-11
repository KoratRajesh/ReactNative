import AnimatedLottieView from 'lottie-react-native';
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
  useFetchAvailableItems,
  useSchmoozedYouMatchesV2,
  useSYSetAdvancedFiltersMutation,
} from '@hooks';
import { useFocusEffect } from '@react-navigation/native';
import { convertKeysToSnake } from '@utils';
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
import { PurchasableGroupTypes } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

export const MIN_AGE = 18;
export const MAX_AGE = 45;
export const MIN_HEIGHT_INCHES = 36;
export const MAX_HEIGHT_INCHES = 84;
export const MAX_DISTANCE_KM = 120;
export const MIN_DISTANCE_KM = 5;
export const ALLOW_BEYOND_MAX_DISTANCE = true;

export const defaultFilters: AdvancedFilters = {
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

  const { data: advancedFilters, refetch: refetchMatches } =
    useSchmoozedYouMatchesV2({
      select: (data) => data.advancedFilters,
    });

  const callRefetchMatches = useCallback(
    (from: 'set' | 'reset') => {
      console.log('==> SY Filters updated successfully', from);
      primitiveStorage.set(MetaInfoStorageKeys.SYRefetchCondition, 'refetch');
      setTimeout(() => {
        allowBackActionRef.current = true;
        refetchMatches();
        navigation.goBack();
      }, 400);
    },
    [navigation, refetchMatches]
  );

  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  const { mutateAsync: setAdvancedFilters, isLoading: isSetting } =
    useSYSetAdvancedFiltersMutation({
      onSuccess: () => callRefetchMatches('set'),
    });
  const { mutate: resetAdvancedFilters, isLoading: isResetting } =
    useAdvancedFilterResetMutation({
      onSuccess: () => callRefetchMatches('reset'),
    });

  const isLoading = isSetting || isResetting;

  const { data: availableItems } = useFetchAvailableItems();
  const hasAdvancedFilters = useMemo(() => {
    const { itemsExpireAt, itemsAvailable } = availableItems || {};
    return (
      (itemsExpireAt?.syAdvancedFilter ?? 0) > Date.now() ||
      (itemsAvailable?.syAdvancedFilter ?? 0) > 0
    );
  }, [availableItems]);

  const hasUnlimitedLikes = useMemo(() => {
    const { itemsExpireAt, itemsAvailable } = availableItems || {};
    return (
      (itemsExpireAt?.syUnlimitedLikes ?? 0) > Date.now() ||
      (itemsAvailable?.syUnlimitedLikes ?? 0) > 0
    );
  }, [availableItems]);

  const commonMixpanelProperties = useMemo(
    () => ({
      has_unlimited_likes: hasUnlimitedLikes ? 'yes' : 'no',
      has_advanced_filters: hasAdvancedFilters ? 'yes' : 'no',
    }),
    [hasAdvancedFilters, hasUnlimitedLikes]
  );

  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          ...commonMixpanelProperties,
          ...(properties ?? {}),
        },
      });
    },
    [commonMixpanelProperties]
  );

  const isAdvancedFilterActive = useMemo(() => {
    if (!availableItems) return false;
    const expiresAt = availableItems?.itemsExpireAt?.syAdvancedFilter;
    const available = availableItems?.itemsAvailable?.syAdvancedFilter ?? 0;
    return expiresAt ? expiresAt > Date.now() : available > 0;
  }, [availableItems]);

  const onPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything: boolean
    ) => {
      if (type === 'SY_ADVANCED_FILTER' && didBuyAnything) {
        //Success
        logEvent(EventEnum.SchmoozedYouScreen, 'Advanced Filter Purchased'); //TODO: Update event name
      }
    },
    [logEvent]
  );

  const showPaywall = useCallback(() => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SY_ADVANCED_FILTER',
        source: 'Advanced Filters Screen',
        isSwipeable: true,
        onSuccess: onPaymentSuccess,
      },
    });
  }, [navigation, onPaymentSuccess]);

  const [localFilters, setLocalFilters] = useState<AdvancedFilters>(
    advancedFilters ?? defaultFilters
  );

  useEffect(() => {
    if (advancedFilters) {
      setLocalFilters(advancedFilters);
    }
  }, [advancedFilters]);

  // Checks if any filters are active (not default)
  const isSessionFiltered = useMemo(() => {
    return JSON.stringify(localFilters) !== JSON.stringify(defaultFilters);
  }, [localFilters]);

  // Checks if local changes differ from what's on the server
  const isActualChange = useMemo(() => {
    return (
      JSON.stringify(localFilters) !==
      JSON.stringify(advancedFilters ?? defaultFilters)
    );
  }, [localFilters, advancedFilters]);

  useFocusEffect(
    useCallback(() => {
      if (!isAdvancedFilterActive && isActualChange) {
        setLocalFilters(advancedFilters ?? defaultFilters);
      }
    }, [isAdvancedFilterActive, isActualChange, advancedFilters])
  );

  const onPressUnlock = useCallback(() => {
    if (!isAdvancedFilterActive) {
      showPaywall();
      return;
    }
    if (!isActualChange) {
      navigation.goBack();
      return;
    }
    try {
      setAdvancedFilters({
        payload: convertKeysToSnake(localFilters) as SetAdvancedFiltersPayload,
      });
    } catch (error) {
      console.error('Error updating filters:', error);
    }
  }, [
    isAdvancedFilterActive,
    showPaywall,
    isActualChange,
    navigation,
    setAdvancedFilters,
    localFilters,
  ]);

  const [isSaveChangesModalVisible, setIsSaveChangesModalVisible] =
    useState(false);

  const allowBackActionRef = useRef<boolean>(false);

  const onPressBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (
        e.data.action.type === 'GO_BACK' &&
        !allowBackActionRef.current &&
        isActualChange
      ) {
        e.preventDefault();
        setIsSaveChangesModalVisible(true);
      }
    });
    return listener;
  }, [isActualChange, navigation]);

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
    if (!isAdvancedFilterActive) {
      showPaywall();
      return;
    }
    // Always reset local state for immediate feedback
    setLocalFilters(defaultFilters);

    // Check if server filters are already default
    const isServerAlreadyDefault =
      JSON.stringify(advancedFilters ?? defaultFilters) ===
      JSON.stringify(defaultFilters);

    if (!isServerAlreadyDefault) {
      // If server has active filters, call the API to reset them
      resetAdvancedFilters({});
    }
  }, [
    resetAdvancedFilters,
    isAdvancedFilterActive,
    showPaywall,
    advancedFilters,
  ]);

  const onPressSaveChanges = useCallback(
    (onPressYes: boolean) => {
      if (!isAdvancedFilterActive) {
        showPaywall();
        return;
      }
      allowBackActionRef.current = true;
      setIsSaveChangesModalVisible(false);
      if (onPressYes) {
        onPressUnlock();
      } else {
        onPressBack();
      }
    },
    [isAdvancedFilterActive, showPaywall, onPressUnlock, onPressBack]
  );

  const onValuesChangeStart = useCallback(() => {
    if (!isAdvancedFilterActive) {
      showPaywall();
    }
  }, [isAdvancedFilterActive, showPaywall]);

  return (
    <>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.primary.yaleBlue}
                strokeWidth={2}
              />
            }
            onPress={onPressBack}
          />
          <OutlinedText>Filter your likes</OutlinedText>
          <Pressable style={styles.resetButton} onPress={onPressReset}>
            <StyledText
              style={{
                color: isSessionFiltered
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
                  source: 'SCHMOOZED_YOU',
                  sourceForEvent: 'Schmoozed You',
                });
              }}
            />
            <Divider color={colors.divider.dividerWhiteDiv} />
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
              onValuesChangeStart={
                !isAdvancedFilterActive ? onValuesChangeStart : undefined
              }
            />
            <Divider color={colors.divider.dividerWhiteDiv} />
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
              onValuesChangeStart={
                !isAdvancedFilterActive ? onValuesChangeStart : undefined
              }
            />
            <Divider color={colors.divider.dividerWhiteDiv} />
            <DistanceField
              initialValue={localFilters.maxDistanceKm}
              maxDistance={MAX_DISTANCE_KM}
              minDistance={MIN_DISTANCE_KM}
              isAllowBeyondMaxDistance={
                localFilters.allowBeyondMaxDistance ?? ALLOW_BEYOND_MAX_DISTANCE
              }
              onAllowBeyondMaxDistance={updateAllowBeyondMaxDistance}
              onChange={updateDistance}
              onInteractionStart={
                !isAdvancedFilterActive ? onValuesChangeStart : undefined
              }
            />
            <Divider color={colors.divider.dividerWhiteDiv} />
            <MultiSelectField
              bottomSheetName="datingIntentions"
              choices={filterConfig?.datingIntentionsChoices || []}
              icon={require('@images/user-profile-edit-screen/dating-intention.webp')}
              initialValue={localFilters.datingIntentions}
              title="What's their dating goal?"
              onChange={updateDatingIntentions}
              onInteractionStart={
                !isAdvancedFilterActive ? onValuesChangeStart : undefined
              }
            />
            <Divider color={colors.divider.dividerWhiteDiv} />
            <MultiSelectField
              bottomSheetName="smokingHabit"
              choices={filterConfig?.smokingHabitChoices || []}
              icon={require('@images/user-profile-edit-screen/smoking.webp')}
              initialValue={localFilters.smokingHabit}
              title="Do they smoke?"
              onChange={updateSmokingHabit}
              onInteractionStart={
                !isAdvancedFilterActive ? onValuesChangeStart : undefined
              }
            />
            <Divider color={colors.divider.dividerWhiteDiv} />
            <MultiSelectField
              bottomSheetName="drinkingHabit"
              choices={filterConfig?.drinkingHabitChoices || []}
              icon={require('@images/user-profile-edit-screen/drinking.webp')}
              initialValue={localFilters.drinkingHabit}
              title="Do they drink?"
              onChange={updateDrinkingHabit}
              onInteractionStart={
                !isAdvancedFilterActive ? onValuesChangeStart : undefined
              }
            />
            <Divider color={colors.divider.dividerWhiteDiv} />
            <MultiSelectField
              bottomSheetName="languages"
              choices={filterConfig?.languagesChoices || []}
              icon={require('@images/user-profile-edit-screen/language.webp')}
              initialValue={localFilters.languages}
              title="Which languages do they speak?"
              onChange={updateLanguages}
              onInteractionStart={
                !isAdvancedFilterActive ? onValuesChangeStart : undefined
              }
            />
            <Divider color={colors.divider.dividerWhiteDiv} />
            <MultiSelectField
              bottomSheetName="religiousBeliefs"
              choices={filterConfig?.religiousBeliefChoices || []}
              icon={require('@images/user-profile-edit-screen/religious-beliefs.webp')}
              initialValue={localFilters.religiousBelief}
              title="What's their religious beliefs?"
              onChange={updateReligiousBelief}
              onInteractionStart={
                !isAdvancedFilterActive ? onValuesChangeStart : undefined
              }
            />
          </View>
        </ScrollView>
        <View style={styles.buttonWrap}>
          <PrimaryButton
            isLoading={isSetting}
            label={
              isAdvancedFilterActive
                ? 'Apply Filters'
                : 'Unlock Advanced filters'
            }
            onPress={onPressUnlock}
          />
        </View>
      </ScreenFrame>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <View style={styles.loaderWrapper}>
          <View style={styles.backgroundWrapper} />
          <AnimatedLottieView
            ref={loaderLottieRef}
            cacheComposition
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isSaveChangesModalVisible}
      >
        <Suspense fallback={<View />}>
          <SaveYourChangesModal
            onPressNo={() => onPressSaveChanges(false)}
            onPressYes={() => onPressSaveChanges(true)}
          />
        </Suspense>
      </Modal>
    </>
  );
};

export default AdvancedFiltersScreen;
