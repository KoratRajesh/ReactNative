import { ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';

const PersonaSelectionScreen = () => {
  return (
    <ScreenFrame>
      <FastImage />
      <StyledText
        variant="h3"
        style={{
          color: colors.typography.vampireBlack,
        }}
      >
        Select your Cupid persona
      </StyledText>
      <StyledText>You can chat with the below bots</StyledText>
    </ScreenFrame>
  );
};

export default PersonaSelectionScreen;
