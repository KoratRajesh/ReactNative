import { Chip, InfoIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
import { LOTTIE_URI } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { convertBase100ToHex } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SELECTED_LANDUAGE_AI_COMPANION_KEY } from '../constants';
const LanguageSelectionModal = ({
  onSelectLanguage,
}: {
  onSelectLanguage: (language: string) => void;
}) => {
  const { bottom } = useSafeAreaInsets();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const languages = ['English', 'Hindi'];
  useEffect(() => {
    const handleSelectedLanguage = () => {
      AsyncStorage.getItem(SELECTED_LANDUAGE_AI_COMPANION_KEY).then((value) => {
        if (value) {
          setSelectedLanguage(value);
        }
      });
    };
    handleSelectedLanguage();
  }, [setSelectedLanguage]);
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
          bottom: bottom + dimensions[2],
          left: 20,
          gap: 20,
          right: 20,
          padding: 20,
          borderRadius: borderRadii.xl,
        }}
      >
        <AnimatedLottieView
          autoPlay
          loop
          source={{ uri: LOTTIE_URI }}
          style={{
            alignSelf: 'center',
            height: 60,
            width: 60,
            position: 'absolute',
            top: -dimensions[6],
          }}
        />
        <View style={{ marginTop: dimensions[6] }}>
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
                  AsyncStorage.setItem(
                    SELECTED_LANDUAGE_AI_COMPANION_KEY,
                    language
                  );
                  setSelectedLanguage?.(language);
                } else {
                  AsyncStorage.removeItem(SELECTED_LANDUAGE_AI_COMPANION_KEY);
                }
                setTimeout(() => {
                  onSelectLanguage(language);
                }, 500);
              }}
            />
          ))}
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <InfoIcon color={colors.typography.tDisabled} size={12} />
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.tDisabled,
              marginLeft: dimensions[1],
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
