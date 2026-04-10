import * as Haptics from 'expo-haptics';

import {
  BirthdayIcon,
  CenterModal,
  CenterModalRef,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchInitData,
  useOnboardingStepsCompletion,
  useSendFacebookEventMutation,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmationModal, ProfileProgressBar } from '../../components';
import type { AgeRefProps, Props } from './types';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { getAge } from '@utils';
import { Keyboard, TouchableWithoutFeedback, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfileProgress } from '../../hooks';
import type { AgeData } from './components';
import { AgeInput } from './components';
import { styles } from './styles';
import {
  formatNumber,
  validateDay,
  validateMonth,
  validateYear,
} from './utils';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';

const AgeFormScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };

  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const { isLoading, mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      setSuccessStatus('dob');
    },
  });
  const { data: config } = useFetchInitData();
  const { mutate: facebookMutate } = useSendFacebookEventMutation({});
  const { data: userData } = useUserDetailsQuery();

  const ageRef = useRef<AgeRefProps>(null);
  const [showOnCalendar, setShowOnCalendar] = useState(true);
  const confirmationModalRef = useRef<CenterModalRef>(null);
  const [usersAge, setUsersAge] = useState(0);

  const [ageData, setAgeData] = useState<AgeData>({
    day: '',
    month: '',
    year: '',
  });

  // Track individual field validation states
  const [isInvalidDay, setIsInvalidDay] = useState(false);
  const [isInvalidMonth, setIsInvalidMonth] = useState(false);
  const [isInvalidYear, setIsInvalidYear] = useState(false);

  const handleInvalid = () => {
    ageRef.current?.setIsValid(true);
    setShowOnCalendar(true);
    // Clear individual field errors
    setIsInvalidDay(false);
    setIsInvalidMonth(false);
    setIsInvalidYear(false);
  };

  const { day, month, year } = ageData;

  const hasMaxLengthReached =
    formatNumber(day).length === 2 &&
    parseInt(month) <= 12 &&
    year.length === 4;

  // Validate individual fields as they are completed
  useEffect(() => {
    const { day, month, year } = ageData;

    // Validate day if it's completed (2 characters)
    if (day.length === 2) {
      const isDayValid = validateDay(day, month, year);
      setIsInvalidDay(!isDayValid);
      if (!isDayValid) {
        setShowOnCalendar(false);
      }
    } else {
      setIsInvalidDay(false);
    }

    // Validate month if it's completed (2 characters)
    if (month.length === 2) {
      const isMonthValid = validateMonth(month);
      setIsInvalidMonth(!isMonthValid);
      if (!isMonthValid) {
        setShowOnCalendar(false);
      }
    } else {
      setIsInvalidMonth(false);
    }

    // Validate year if it's completed (4 characters)
    if (year.length === 4) {
      const isYearValid = validateYear(year);
      setIsInvalidYear(!isYearValid);
      if (!isYearValid) {
        setShowOnCalendar(false);
      }
    } else {
      setIsInvalidYear(false);
    }

    // Reset showOnCalendar if all fields are valid
    if (
      (day.length !== 2 || validateDay(day, month, year)) &&
      (month.length !== 2 || validateMonth(month)) &&
      (year.length !== 4 || validateYear(year))
    ) {
      setShowOnCalendar(true);
    }

    // Validate overall age (including age range) when all fields are complete
    if (
      day.length === 2 &&
      month.length === 2 &&
      year.length === 4 &&
      validateDay(day, month, year) &&
      validateMonth(month) &&
      validateYear(year)
    ) {
      // Check if the age is within the valid range (minAge to maxAge)
      const isAgeValid = ageRef.current?.getIsValid();
      if (!isAgeValid) {
        setShowOnCalendar(false);
        ageRef.current?.setIsValid(false);
      }
    }

    // Automatically dismiss keyboard when all fields are complete and valid
    if (
      day.length === 2 &&
      month.length === 2 &&
      year.length === 4 &&
      validateDay(day, month, year) &&
      validateMonth(month) &&
      validateYear(year) &&
      ageRef.current?.getIsValid()
    ) {
      Keyboard.dismiss();
    }
  }, [ageData]);

  useEffect(() => {
    if (
      userData &&
      userData.firstName &&
      userData.firstName.length > 0 &&
      !!userData.dob
    ) {
      try {
        const dob = userData.dob;
        if (!dob.toISOString()) return;
        const [day, month, year] = dob
          .toISOString()
          .split('T')[0]
          .split('-')
          .reverse();
        if (parseInt(year) === 1970) return;
        setAgeData({ day, month, year });
      } catch (e) {
        console.log(e);
      }
    }
  }, [userData]);

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const onSubmit = () => {
    if (ageRef.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setUsersAge(getAge(ageRef.current?.getDob()) ?? 0);
      confirmationModalRef.current?.present();
    }
  };

  const onPressCancel = () => {
    confirmationModalRef.current?.dismiss();
  };

  const onPressConfirm = useCallback(async () => {
    confirmationModalRef.current?.dismiss();
    if (ageRef.current) {
      const dob = ageRef.current?.getDob();
      const age = getAge(dob);
      increaseProgress();
      storeStepStatusLocally('dob', { dob: dob });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { dob: storedDOB, ...storedValues } =
        getFailedKeysWithValues('dob');
      const data = await mutateAsync({
        dob,
        onboardingStatus: 'AGE',
        isOnboarding: true,
        requireOnboardingFlow: true,
        ...storedValues,
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingBasicDetails,
        eventName: 'DOB entered',
        properties: {
          whether_underage: age && age < 18,
          source: 'ad',
          onboarding_mode: data?.flowName,
        },
      });
      if (age && age < 18) {
        const isUnderageFlowActive = config?.isUnderageFlowActive ?? false;
        facebookMutate({
          eventName: 'underage_user',
        });
        navigation.navigate('AgeBlocker', {
          dobTs: dob.toISOString(),
          isUnderageFlowActive,
          parent: 'age',
        });

        AnalyticsManager.sendAppEventToAdjust(
          AdjustEventTokenEnum.UnderageUser
        );
      } else {
        navigation.navigate('MatchPreferences');
        // navigation.navigate('NotificationPermission', { showProgress: true });
      }
    }
  }, [
    config?.isUnderageFlowActive,
    facebookMutate,
    getFailedKeysWithValues,
    increaseProgress,
    mutateAsync,
    navigation,
    storeStepStatusLocally,
  ]);

  const isDisabled = !hasMaxLengthReached || !showOnCalendar;
  useEffect(() => {
    const timeout = setTimeout(() => {
      ageRef.current?.focusDay();
    }, 300);
    return () => clearTimeout(timeout);
  }, []);
  return (
    <KeyboardAdjustableFrame keyboardGap={12}>
      <ScreenFrame screenName="Onboarding">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={[styles.contentWrapper, contentWrapperStyle]}>
            <ProfileProgressBar
              flowName={userData?.flowName}
              stepName="AgeForm"
            />
            <View style={styles.metaText}>
              <StyledText variant="h3">When is your birthday?</StyledText>
              <StyledText
                style={{ color: colors.typography.typoSecondary }}
                variant="b2-m"
              >
                We use this to show your age. You can’t change it later
              </StyledText>
            </View>
            <AgeInput
              ref={ageRef}
              ageData={ageData}
              handleInvalidInput={handleInvalid}
              isInvalidDay={isInvalidDay}
              isInvalidMonth={isInvalidMonth}
              isInvalidYear={isInvalidYear}
              minAge={config?.minAgeAllowedOnApp ?? 13}
              setAgeData={setAgeData}
            />
            <View
              style={{
                flexDirection: 'row',
                alignSelf: 'center',
                gap: 8,
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: colors.common.white,
                padding: 12,
                paddingBottom: 0,
                flexWrap: 'wrap',
              }}
            >
              <View style={{ flex: 1, paddingBottom: bottom }}>
                <PrimaryButton
                  isDisabled={isDisabled}
                  isLoading={isLoading}
                  label="Continue"
                  onPress={onSubmit}
                />
              </View>
            </View>
            {/* <View
            style={{
              flexDirection: 'row',
              alignSelf: 'center',
              gap: 8,
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: colors.common.white,
              borderRadius: 12,
              padding: 12,
              flexWrap: 'wrap',
            }}
          >
            <View style={{ flex: 1, paddingBottom: bottom }}>
              <PrimaryButton
                isDisabled={isDisabled}
                isLoading={isLoading}
                label="Continue"
                onPress={onSubmit}
              />
            </View>
          </View> */}
            {/* <View style={styles.buttonContainer}>
            <TopNavIconButton
              withBackground
              colorScheme="blue"
              isDisabled={isDisabled}
              isLoading={isLoading}
              size="xl"
              icon={
                <ArrowIcon
                  size={dimensions[5]}
                  color={
                    isDisabled
                      ? colors.divider.dividerBlueDiv
                      : colors.common.white
                  }
                />
              }
              onPress={onSubmit}
            />
          </View> */}
          </View>
        </TouchableWithoutFeedback>
      </ScreenFrame>
      <CenterModal ref={confirmationModalRef}>
        <ConfirmationModal
          highlightWords={[`${usersAge}`]}
          icon={<BirthdayIcon />}
          subtitle="Make sure this is your correct age as you can’t change this later"
          title={`You are ${usersAge}`}
          onCancel={onPressCancel}
          onConfirm={onPressConfirm}
        />
      </CenterModal>
    </KeyboardAdjustableFrame>
  );
};

export default AgeFormScreen;
