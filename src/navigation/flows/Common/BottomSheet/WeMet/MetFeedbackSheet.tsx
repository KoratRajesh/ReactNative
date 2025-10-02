import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import React from 'react';
import { View } from 'react-native';

const MetFeedbackSheet = ({ onDismiss }) => {
  return (
    <View
      style={{
        gap: 12,
        paddingHorizontal: 12,
      }}
    >
      <StyledText
        variant="h3"
        style={{
          textAlign: 'center',
          marginTop: 12,
        }}
      >
        {`We're sorry to hear that`}
      </StyledText>
      <StyledText
        variant="b1-m"
        style={{
          textAlign: 'center',
          marginBottom: 12,
          color: colors.typography.onyx,
        }}
      >
        We will use your feedback to improve your matching experience. Your
        responses are private.
      </StyledText>
      <BaseButton label="Ok, got it" onPress={onDismiss} />
    </View>
  );
};

export default React.memo(MetFeedbackSheet);
