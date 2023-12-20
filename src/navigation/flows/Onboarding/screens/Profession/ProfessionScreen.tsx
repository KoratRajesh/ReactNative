import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BaseButton,
  BottomSheetProvider,
  ScreenFrame,
  StyledText,
} from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { capitalizeFirstLetter } from '@utils';

import { ProfessionCard, ProfessionInput } from './components';
import { ProfileProgressBar } from '../../components';

import { styles } from './styles';
import type { Props, RenderProfessions } from './types';
import { useProfileProgress } from '../../hooks';

const renderProfessions: RenderProfessions = [
  { id: 1, name: 'Studying' },
  { id: 2, name: 'Working' },
];

const ProfessionScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();

  const { isLoading, mutateAsync } = useUserDetailsMutation();
  const { data: userData } = useUserDetailsQuery();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };

  const [name, setName] = useState({
    school: '',
    work: '',
  });
  const [selectedProfession, setSelectedProfession] = useState('');

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const renderedProfessions = renderProfessions.map((profession) => {
    const isSelected = selectedProfession === profession.name;
    const selectProfession = () => {
      setSelectedProfession(profession.name);
    };
    return (
      <ProfessionCard
        key={profession.id}
        isSelected={isSelected}
        profession={profession.name}
        onChange={selectProfession}
      />
    );
  });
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
    increaseProgress();
    await mutateAsync({
      occupationalStatus: selectedProfession.toLowerCase(),
      ...basicDetails,
      onboardingStatus: 'OCCUPATION',
    });

    navigation.navigate('PhotoUpload', {
      incognitoStatus: !!userData?.incognitoStatus,
    });

    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingProfession,
      eventName: `Work/Study Continue Button`,
      properties: { basicDetails, selectedProfession },
    });
  };

  const buttonLabel = isNameEmpty ? 'Skip' : 'Continue';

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

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar progress={4} />
          <View style={styles.metaText}>
            <StyledText variant="h3">
              📖 What are you doing currently
            </StyledText>
            <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
              Help us to understand more about you
            </StyledText>
          </View>
          <View style={styles.professionWrapper}>{renderedProfessions}</View>
          <ProfessionInput
            name={selectedProfession == 'Studying' ? name.school : name.work}
            selectedProfession={selectedProfession}
            setName={(value) => {
              if (selectedProfession == 'Studying') {
                setName({ ...name, school: value });
              } else {
                setName({ ...name, work: value });
              }
            }}
          />
          <View style={styles.buttonWrapper}>
            <BaseButton
              isDisabled={!selectedProfession}
              isLoading={isLoading}
              label={buttonLabel}
              onPress={onSubmit}
            />
          </View>
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default ProfessionScreen;
