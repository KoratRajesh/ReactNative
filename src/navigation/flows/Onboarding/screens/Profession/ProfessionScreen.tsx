import {
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { useEffect, useState } from 'react';

import { AnalyticsManager, EventEnum } from '@managers';
import { ProfessionWrapper } from '@navigation/flows/Common';
import { useQueryClient } from '@providers';
import type { UserProfile } from '@types';
import { QueryKeyGenerator, capitalizeFirstLetter } from '@utils';
import Toast from 'react-native-toast-message';
import { config } from '../../NavigationConfig';
import { useProfileProgress } from '../../hooks';
import type { Props } from './types';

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
  const { data: welcomeData } = useWelcomeApiQuery();
  const onSubmit = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingOccupation,
      eventName: isNameEmpty ? 'Skip button' : 'Continue button',
      properties: {
        field: isNameEmpty ? '' : name.work.length > 0 ? 'work' : 'college',
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
    const basicDetails = {};
    if (!isNameEmpty) {
      if (name.school.length > 0) {
        basicDetails['school'] = name.school;
      }
      if (name.work.length > 0) {
        basicDetails['work'] = name.work;
      }
    }
    increaseProgress();
    //store memeSeeds in UserProfile
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        return {
          ...oldData,
          occupationalStatus: selectedProfession.toLowerCase() || null,
        };
      }
    );
    storeStepStatusLocally('occupationalStatus', {
      occupationalStatus: selectedProfession.toLowerCase() || null,
      school: name.school,
      work: name.work,
    });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { occupationalStatus: sortedOS, ...storedValues } =
      getFailedKeysWithValues('occupationalStatus');
    const payload = {
      ...basicDetails,
      onboardingStatus: 'OCCUPATION',
      isOnboarding: true,
      ...storedValues,
    };
    if (selectedProfession) {
      payload['occupationalStatus'] = selectedProfession.toLowerCase();
    }
    mutateAsync(payload);

    // navigation.navigate('WatchlistPreferences');
    const flow = userData?.flowName;
    const screen = config?.Profession[flow as string]?.screen;
    const params = config?.Profession[flow as string]?.getParams?.(userData);
    if (screen && params) {
      navigation.navigate(screen, params);
    } else {
      navigation.navigate(screen);
    }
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
