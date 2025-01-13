import { useEffect, useState } from 'react';
import {
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';

import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
import { ProfessionWrapper } from '@navigation/flows/Common';
import type { Props } from './types';
import Toast from 'react-native-toast-message';
import { useProfileProgress } from '../../hooks';
import { capitalizeFirstLetter } from '@utils';

const ProfessionScreen = ({ navigation }: Props) => {
  const { isLoading, mutateAsync, isPaused } = useUserDetailsMutation({
    onSuccess: () => {
      console.log('saved success: occupationalStatus');
      setSuccessStatus('occupationalStatus');
    },
  });
  const { data: userData } = useUserDetailsQuery();
  const { setSuccessStatus, getFailedKeysForScreen, getStoredValuesForKeys } =
    useOnboardingStepsCompletion();
  const keys = getFailedKeysForScreen('occupationalStatus');
  const storedValues = getStoredValuesForKeys(keys);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { occupationalStatus, ...filteredStoredValues } = storedValues;
  console.log('======>>>>> ' + JSON.stringify(storedValues));
  const [name, setName] = useState({
    school: '',
    work: '',
  });
  const [selectedProfession, setSelectedProfession] = useState('');

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  useEffect(() => {
    if (isPaused) {
      Toast.show({
        type: 'customToast',
        autoHide: false,
        props: {
          imageSource: require('@images/common/no-internet.webp'),
        },
        text1: 'Please check your internet connection!',
      });
    } else {
      Toast.hide();
    }
  }, [isPaused]);
  const isNameEmpty = !name.school && !name.work;

  const onSubmit = async () => {
    const basicDetails = {};
    if (!isNameEmpty) {
      if (name.school.length > 0) {
        basicDetails['school'] = name.school;
      }
      if (name.work.length > 0) {
        basicDetails['work'] = name.work;
      }
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingProfession,
      eventName: 'Entered Input',
      properties: {
        input: !isNameEmpty
          ? name.school.length > 0
            ? name.school
            : name.work
          : '',
      },
    });
    increaseProgress();
    mutateAsync({
      occupationalStatus: selectedProfession.toLowerCase(),
      ...basicDetails,
      onboardingStatus: 'OCCUPATION',
      isOnboarding: true,
      ...filteredStoredValues,
    });

    navigation.navigate('PhotoUpload', {
      incognitoStatus: !!userData?.incognitoStatus,
      showPicker: false,
    });
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  useEffect(() => {
    if (userData?.occupationalStatus) {
      setSelectedProfession(
        capitalizeFirstLetter(userData?.occupationalStatus)
      );
      if (userData?.occupationalStatus === 'studying') {
        setName((prev) => ({
          ...prev,
          school: userData?.school || '',
        }));
      } else {
        setName((prev) => ({
          ...prev,
          work: userData?.work || '',
        }));
      }
    }
  }, [userData?.occupationalStatus, userData?.school, userData?.work]);
  const nameSetter = (value) => {
    if (selectedProfession == 'Studying') {
      setName({ ...name, school: value });
    } else {
      setName({ ...name, work: value });
    }
  };

  return (
    <ProfessionWrapper
      isLoading={isLoading}
      isPaused={isPaused}
      name={name}
      nameSetter={nameSetter}
      selectedProfession={selectedProfession}
      setSelectedProfession={setSelectedProfession}
      onSubmit={onSubmit}
    />
  );
};

export default ProfessionScreen;
