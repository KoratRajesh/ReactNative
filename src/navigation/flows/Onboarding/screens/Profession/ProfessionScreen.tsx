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
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import type { UserProfile } from '@types';

const ProfessionScreen = ({ navigation }: Props) => {
  const { isLoading, mutateAsync, isPaused } = useUserDetailsMutation({
    onSuccess: () => {
      setSuccessStatus('occupationalStatus');
    },
  });
  const { data: userData } = useUserDetailsQuery();
  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const queryClient = useQueryClient();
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
    //store memeSeeds in UserProfile
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        return {
          ...oldData,
          occupationalStatus: selectedProfession.toLowerCase(),
        };
      }
    );
    storeStepStatusLocally('occupationalStatus', {
      occupationalStatus: selectedProfession.toLowerCase(),
      school: name.school,
      work: name.work,
    });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { occupationalStatus: sortedOS, ...storedValues } =
      getFailedKeysWithValues('occupationalStatus');
    mutateAsync({
      occupationalStatus: selectedProfession.toLowerCase(),
      ...basicDetails,
      onboardingStatus: 'OCCUPATION',
      isOnboarding: true,
      ...storedValues,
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
