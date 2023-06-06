import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';

import {
  Experimental_Button as ExperimentalButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { ProfessionCard, ProfessionInput } from './components';
import { ProfileProgressBar } from '../../components';

import { styles } from './styles';
import type { RenderProfessions } from './types';

const renderProfessions: RenderProfessions = [
  { id: 1, name: 'Studying' },
  { id: 2, name: 'Working' },
];

const ProfessionScreen = () => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const [name, setName] = useState('');
  const [selectedProfession, setSelectedProfession] = useState('');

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

  const onSubmit = () => console.log('name', name);
  const isNameEmpty = name.length === 0;

  const isButtonDisabled =
    !selectedProfession || (selectedProfession === 'Studying' && isNameEmpty);
  const buttonLabel =
    selectedProfession === 'Working' && isNameEmpty
      ? "I'll do this later"
      : 'Continue';

  useEffect(() => {
    setName('');
  }, [selectedProfession]);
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
          <ExperimentalButton
            isDisabled={isButtonDisabled}
            label={buttonLabel}
            onPress={onSubmit}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default ProfessionScreen;
