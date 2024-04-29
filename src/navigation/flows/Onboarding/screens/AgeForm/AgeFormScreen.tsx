import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { ArrowIcon, IconButton, ScreenFrame, StyledText } from '@components';
import { AgeInput, Calendar } from './components';
import { ProfileProgressBar } from '../../components';

import { styles } from './styles';

import type { AgeData } from './components';
import type { AgeRefProps, Props } from './types';
import { useProfileProgress } from '../../hooks';
import { getAge } from '@utils';
import { formatNumber } from './utils';
import {
  useFetchInitData,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const AgeFormScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };

  const { isLoading, mutateAsync } = useUserDetailsMutation();
  const { data: config } = useFetchInitData();
  const { data: userData } = useUserDetailsQuery();

  const ageRef = useRef<AgeRefProps>(null);
  const [showOnCalendar, setShowOnCalendar] = useState(true);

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
      const dob = ageRef.current?.getDob();
      const age = getAge(dob);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Alert.alert(
        `Your age is ${age}`,
        'Make sure this is your correct age as you can’t change this later',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.OnboardingBasicDetails,
                eventName: 'Age Pop-Up Cancel Button',
              });
            },
          },
          {
            text: 'Confirm',
            onPress: async () => {
              increaseProgress();
              await mutateAsync({ dob, onboardingStatus: 'AGE' });
              if (age && age < 18) {
                if (config?.isUnderageFlowActive ?? false) {
                  navigation.navigate('AgeBlocker');
                } else {
                  navigation.navigate('UnderageBlockerScreen');
                }
              } else {
                navigation.navigate('NotificationPermission');
              }

              AnalyticsManager.logEvent({
                eventType: EventEnum.OnboardingBasicDetails,
                eventName: 'Age Pop-Up Confirm Button',
              });
            },
          },
        ]
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingBasicDetails,
        eventName: 'DOB Next Button',
        properties: { dob: dob.toString() },
      });
    }
  };

  const isDisabled = !hasMaxLengthReached || !showOnCalendar;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardAvoidingView}
    >
      <ScreenFrame screenName="Onboarding" shouldCloseKeyboard={false}>
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar progress={3} />
          <View style={styles.metaText}>
            <StyledText variant="h3">🎂 When is your birthday?</StyledText>
            <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
              We use this to calculate the age on your profile. You won’t be
              able to change this later.
            </StyledText>
          </View>
          <Calendar ageData={ageData} showOnCalendar={showOnCalendar} />
          <AgeInput
            ref={ageRef}
            ageData={ageData}
            handleInvalidInput={handleInvalid}
            minAge={config?.minAgeAllowedOnApp ?? 13}
            setAgeData={setAgeData}
          />
          <View style={styles.buttonContainer}>
            <IconButton
              showShadow
              icon={<ArrowIcon />}
              isDisabled={!!isDisabled}
              isLoading={isLoading}
              size="lg"
              onPress={onSubmit}
            />
          </View>
        </View>
      </ScreenFrame>
    </KeyboardAvoidingView>
  );
};

export default AgeFormScreen;
