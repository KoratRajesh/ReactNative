import { BaseButton, Chip, InfoIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';

import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

const LanguageSelectionModal = ({
  onSelectLanguage,
}: {
  onSelectLanguage: (language: string) => void;
}) => {
  const { bottom } = useSafeAreaInsets();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const languages = ['English', 'Hindi'];
  return (
    <Pressable
      style={{
        backgroundColor: colors.common.black + convertBase100ToHex(40),
        padding: 20,
        borderRadius: 10,
        flex: 1,
      }}
      onPress={() => {
        console.log('pressed');
      }}
    >
      <View
        style={{
          backgroundColor: colors.common.white,
          position: 'absolute',
          bottom: bottom + 20,
          left: 20,
          gap: 20,
          right: 20,
          padding: 20,
          borderRadius: 10,
        }}
      >
        <View>
          <StyledText>Choose primary bot language?</StyledText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            gap: 10,
          }}
        >
          {languages.map((language) => (
            <Chip
              key={language}
              isSelected={selectedLanguage === language}
              label={language}
              onChange={(isSelected) => {
                if (isSelected) {
                  setSelectedLanguage(language);
                }
              }}
            />
          ))}
        </View>
        <BaseButton
          label="Save language"
          size="lg"
          onPress={() => {
            onSelectLanguage(selectedLanguage);
          }}
        />
        <View
          style={{
            flexDirection: 'row',
          }}
        >
          <InfoIcon color={colors.typography.blueDisabled_2} size={12} />
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.blueDisabled_2,
            }}
          >
            You can still talk in any language
          </StyledText>
        </View>
      </View>
    </Pressable>
  );
};

export default LanguageSelectionModal;
