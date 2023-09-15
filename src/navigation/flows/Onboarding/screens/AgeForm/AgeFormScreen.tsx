import { useEffect, useRef, useState } from 'react';
import {
  Alert,

  // Keyboard,
  KeyboardAvoidingView,
  Platform,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';
import { ArrowIcon, IconButton, ScreenFrame, StyledText } from '@components';
import { AgeInput, Calendar } from './components';
import { ProfileProgressBar } from '../../components';

import { styles } from './styles';

import type { AgeData } from './components';
import type { AgeRefProps, Props } from './types';
import { useProfileProgress } from '../../hooks';
import { getAge } from '@utils';
import { formatNumber } from './utils';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const AgeFormScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };

  const { isLoading, mutateAsync } = useUserDetailsMutation();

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
    // try {

    // if (Platform.OS === 'ios') {
    //   Keyboard.removeAllListeners('keyboardDidHide');

    //   const subscribe = Keyboard.addListener('keyboardDidHide', () => {
    //     if (ageRef.current) {
    //       const dob = ageRef.current?.getDob();
    //       const age = getAge(dob);

    //       Alert.alert(
    //         `Your age is ${age}`,
    //         'Make sure this is your correct age as you can’t change this later',
    //         [
    //           {
    //             text: 'Cancel',
    //             style: 'cancel',
    //             onPress: () => {
    //               AnalyticsManager.logEvent({
    //                 eventType: EventEnum.OnboardingBasicDetails,
    //                 eventName: 'Age Pop-Up Cancel Button',
    //               });
    //             },
    //           },
    //           {
    //             text: 'Confirm',
    //             onPress: async () => {
    //               increaseProgress();
    //               console.log('dob', dob);
    //               await mutateAsync({ dob });
    //               subscribe.remove();
    //               navigation.navigate('Profession');

    //               AnalyticsManager.logEvent({
    //                 eventType: EventEnum.OnboardingBasicDetails,
    //                 eventName: 'Age Pop-Up Confirm Button',
    //               });
    //             },
    //           },
    //         ]
    //       );
    //       AnalyticsManager.logEvent({
    //         eventType: EventEnum.OnboardingBasicDetails,
    //         eventName: 'DOB Next Button',
    //         properties: { dob: dob.toString() },
    //       });
    //     }
    //   });

    //   Keyboard.dismiss();
    // } else {
    //   Keyboard.dismiss();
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
              console.log('dob', dob);
              await mutateAsync({ dob });

              navigation.navigate('Profession');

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
    // }
    // } catch (e) {
    //   console.log(e);
    // }
    // setTimeout(() => {

    // }, 200);
  };

  const isDisabled = !hasMaxLengthReached || !showOnCalendar;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardAvoidingView}
    >
      <ScreenFrame screenName="Onboarding" shouldCloseKeyboard={false}>
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar />
          <View style={styles.metaText}>
            <StyledText variant="h3">🎂 When is your birthday</StyledText>
            <StyledText variant="b2">We use it to show your age</StyledText>
          </View>
          <Calendar ageData={ageData} showOnCalendar={showOnCalendar} />
          <AgeInput
            ref={ageRef}
            ageData={ageData}
            handleInvalidInput={handleInvalid}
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
