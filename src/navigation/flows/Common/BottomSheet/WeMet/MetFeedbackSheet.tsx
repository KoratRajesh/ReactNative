import { BaseButton, StyledText } from '@components';
import { View } from 'react-native';

const MetFeedbackSheet = ({ onDismiss }) => {
  return (
    <View
      style={{
        gap: 12,
      }}
    >
      <StyledText
        variant="h3"
        style={{
          textAlign: 'center',
        }}
      >
        {`We're sorry to hear that`}
      </StyledText>
      <StyledText
        variant="b1-m"
        style={{
          textAlign: 'center',
        }}
      >
        We will use your feedback to improve your matching experience. Your
        responses are private.
      </StyledText>
      <BaseButton label="Ok, got it" onPress={onDismiss} />
    </View>
  );
};

export default MetFeedbackSheet;
