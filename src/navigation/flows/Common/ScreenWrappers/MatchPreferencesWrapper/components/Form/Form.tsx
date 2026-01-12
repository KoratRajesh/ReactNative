import Constants from 'expo-constants';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import {
  CenterModal,
  CenterModalRef,
  HeartIcon,
  PrimaryButton,
} from '@components';
import AgeRange from '../AgeRange';
import GenderList from '../GenderList';

import {
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { useSelectedGenders } from '../../hooks';

import styles from './styles';

import { colors, dimensions, gradients } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { ConfirmationModal } from '@navigation/flows/Onboarding/components';
import { getAge } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AgeProp, Props } from './types';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;

const Form = ({
  initialSelectedGenders = [],
  onSubmit,
  flow,
  hideLoading,
}: Props) => {
  const { data } = useUserDetailsQuery();
  const { bottom } = useSafeAreaInsets();
  const { data: welcomeData } = useWelcomeApiQuery();
  const confirmationModalRef = useRef<CenterModalRef>(null);
  const sendAgeEditEventRef = useRef(false);
  const genderMap: { [key: string]: string } = {
    Male: 'Men',
    Female: 'Women',
  };
  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const calculateAge = useCallback((birthday: Date) => {
    const calculatedAge = getAge(birthday);
    let start = calculatedAge - 2;
    let end = calculatedAge + 2;
    if (start < MIN_AGE) {
      start = MIN_AGE;
    }
    if (end > MAX_AGE) {
      end = MAX_AGE;
    }

    if (end - start < 4) {
      if (end == MAX_AGE) {
        start = end - 4;
      }
      if (start == MIN_AGE) {
        end = start + 4;
      }
    }
    return [start, end] as AgeProp;
  }, []);

  useEffect(() => {
    if (!data) {
      return;
    }

    const { dob } = data;
    const ageRange = calculateAge(dob);
    if (data.firstName && data.firstName.length > 0) setAgeRange(ageRange);
  }, [data, calculateAge]);

  const { selectedGenders, toggleGender } = useSelectedGenders(
    initialSelectedGenders
  );

  const [ageRange, setAgeRange] = useState<AgeProp>(() =>
    calculateAge(data!.dob)
  );
  const updateAgeRange = (minAge: number, maxAge: number) => {
    if (!sendAgeEditEventRef.current) {
      sendAgeEditEventRef.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPreferences,
        eventName: 'Edited age',
        properties: {
          value: ageRange,
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: data?.flowName,
        },
      });
    }
    setAgeRange((range) => {
      if (range[0] === minAge && range[1] === maxAge) {
        return range;
      }

      return [minAge, maxAge];
    });
  };

  const isButtonDisabled = selectedGenders.size === 0;
  const { mutate, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      if (flow === 'onboarding') {
        setSuccessStatus('matchPreferences');
      }
      if (!hideLoading && onSubmit) {
        onSubmit();
      }
    },
  });

  const submitHandler = () => {
    confirmationModalRef.current?.present();
  };

  const onPressCancel = () => {
    confirmationModalRef.current?.dismiss();
  };

  const onPressConfirm = useCallback(async () => {
    confirmationModalRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPreferences,
      eventName: 'Saved match preferences',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: data?.flowName,
      },
    });
    const uploadObj = {
      matchWithGenders: [...selectedGenders],
      matchWithMaxAge: ageRange[1],
      matchWithMinAge: ageRange[0],
    };
    if (flow === 'onboarding') {
      storeStepStatusLocally('matchPreferences', {
        matchWithGenders: [...selectedGenders],
        matchWithMaxAge: ageRange[1],
        matchWithMinAge: ageRange[0],
      });
      uploadObj['onboardingStatus'] = 'MATCHPREFERENCES';
      uploadObj['isOnboarding'] = true;
      Object.assign(uploadObj, getFailedKeysWithValues('matchPreferences'));
    }
    mutate(uploadObj);
    if (hideLoading && onSubmit) {
      onSubmit();
    }
  }, [
    ageRange,
    data?.flowName,
    flow,
    getFailedKeysWithValues,
    hideLoading,
    mutate,
    onSubmit,
    selectedGenders,
    storeStepStatusLocally,
    welcomeData?.onboardingFlowInit,
  ]);

  const gendersString = [...selectedGenders]
    .map((gender) => genderMap[gender] || gender)
    .join(', ');
  return (
    <>
      <View style={styles.wrapper}>
        <GenderList value={selectedGenders} onToggle={toggleGender} />
        <AgeRange onboarding value={ageRange} onChange={updateAgeRange} />
      </View>
      <View
        style={[
          styles.buttonWrapper,
          { paddingBottom: bottom + dimensions[4] },
        ]}
      >
        <PrimaryButton
          isDisabled={isButtonDisabled}
          isLoading={isLoading}
          label="Continue"
          onPress={submitHandler}
        />
      </View>
      <CenterModal ref={confirmationModalRef}>
        <ConfirmationModal
          highlightWords={[gendersString]}
          subtitle="If not, edit your preferences now"
          title={`You want to match with ${gendersString}?`}
          icon={
            <HeartIcon
              isFilled
              color={colors.primary.blueShadesBlue_4}
              gradientColors={gradients.iconGradient}
              size={30}
              strokeWidth={2}
            />
          }
          onCancel={onPressCancel}
          onConfirm={onPressConfirm}
        />
      </CenterModal>
    </>
  );
};

export default Form;
