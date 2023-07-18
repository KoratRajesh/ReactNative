import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';

import { BaseButton, ScreenFrame, StyledText } from '@components';
import { ProfessionCard, ProfessionInput } from './components';
import { ProfileProgressBar } from '../../components';

import { styles } from './styles';
import type { Props, RenderProfessions } from './types';
import { useOnboardingStatus, useUserDetailsMutation } from '@hooks';
import { useProfileProgress } from '../../hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const renderProfessions: RenderProfessions = [
  { id: 1, name: 'Studying' },
  { id: 2, name: 'Working' },
];

const ProfessionScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const { isWhitelistedUser } = useOnboardingStatus();
  const { isLoading, mutateAsync } = useUserDetailsMutation();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const [name, setName] = useState('');
  const [selectedProfession, setSelectedProfession] = useState('');

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const renderedProfessions = renderProfessions.map((profession) => {
    const isSelected = selectedProfession === profession.name;
    const selectProfession = () => {
      setSelectedProfession(profession.name);
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingProfession,
        eventName: `${profession.name} Button`,
      });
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
  const isNameEmpty = name.length === 0;

  const onSubmit = async () => {
    const basicDetails = {};
    if (!isNameEmpty) {
      if (selectedProfession === 'Studying') {
        basicDetails['school'] = name;
      } else {
        basicDetails['work'] = name;
      }
    }
    increaseProgress();
    await mutateAsync({
      occupationalStatus: selectedProfession.toLowerCase(),
      ...basicDetails,
    });
    if (isWhitelistedUser) {
      navigation.navigate('PhotoUpload');
    } else {
      navigation.navigate('MatchPreferences');
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingProfession,
      eventName: `Work/Study Continue Button`,
      properties: basicDetails,
    });
  };

  const buttonLabel = isNameEmpty ? "I'll do this later" : 'Continue';

  useEffect(() => {
    setName('');
  }, [selectedProfession]);

  useEffect(() => {
    navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
  }, [navigation]);

  return (
    <ScreenFrame>
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <ProfileProgressBar />
        <View style={styles.metaText}>
          <StyledText variant="h3">📖 What are you doing currently</StyledText>
          <StyledText variant="b2">
            Help us to understand more about you
          </StyledText>
        </View>
        <View style={styles.professionWrapper}>{renderedProfessions}</View>
        <ProfessionInput
          name={name}
          selectedProfession={selectedProfession}
          setName={setName}
        />
        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <BaseButton
            isDisabled={!selectedProfession}
            isLoading={isLoading}
            label={buttonLabel}
            onPress={onSubmit}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default ProfessionScreen;
