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
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { getAge } from '@utils';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfileProgress } from '../../hooks';
import type { AgeData } from './components';
import { AgeInput } from './components';
import { styles } from './styles';
import { formatNumber } from './utils';
import { FlowName } from '@api/v1/auth/types';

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
  const handleInvalid = () => {
    ageRef.current?.setIsValid(true);
    setShowOnCalendar(true);
  };

  const { day, month, year } = ageData;

  const hasMaxLengthReached =
    formatNumber(day).length === 2 &&
    parseInt(month) <= 12 &&
    year.length === 4;

  useEffect(() => {
    const { day, month, year } = ageData;
    const currentAgeRef = ageRef.current;

    if (day.length >= 1 && month.length >= 1 && year.length === 4) {
      const valid = currentAgeRef?.getIsValid();
      if (!valid) {
        setShowOnCalendar(false);
        currentAgeRef?.setIsValid(false);
      }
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
          source: 'organic',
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
        // navigation.navigate('MatchPreferences', { showProgress: true });
        if (userData?.flowName === FlowName.DEFAULT) {
          navigation.navigate('Profession');
        } else {
          navigation.navigate('MatchPreferences');
        }
      }
    }
  }, [
    userData?.flowName,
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
  const buttonWrapperStyle = { paddingBottom: bottom };

  return (
    <KeyboardAdjustableFrame keyboardGap={12}>
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar
            flowName={userData?.flowName}
            stepName="AgeForm"
          />
          <View style={styles.metaText}>
            <StyledText variant="h2">When is your birthday?</StyledText>
            <StyledText
              style={{ color: colors.typography.typoSecondary }}
              variant="b2-m"
            >
              We use this to calculate the age on your profile. You won’t be
              able to change this later.
            </StyledText>
          </View>
          <AgeInput
            ref={ageRef}
            ageData={ageData}
            handleInvalidInput={handleInvalid}
            minAge={config?.minAgeAllowedOnApp ?? 13}
            setAgeData={setAgeData}
          />
          {/* <View style={{ marginTop: 16 }}>
            <PrimaryButton
              isDisabled={isDisabled}
              isLoading={isLoading}
              label="Continue"
              onPress={onSubmit}
            />
          </View> */}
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
          <View style={styles.bottomWrapper}>
            <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
              <PrimaryButton
                isDisabled={isDisabled}
                isLoading={isLoading}
                label="Continue"
                onPress={onSubmit}
              />
            </View>
          </View>
        </View>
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
      </ScreenFrame>
    </KeyboardAdjustableFrame>
  );
};

export default AgeFormScreen;
