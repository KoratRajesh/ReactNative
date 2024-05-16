import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

const NotMetSheet = ({ profilePic, onDismiss }) => {
  return (
    <View
      style={{
        gap: 12,
        alignItems: 'center',
        paddingHorizontal: 20,
      }}
    >
      <FastImage
        source={{
          uri: profilePic,
        }}
        style={{
          height: 60,
          width: 60,
          borderRadius: 30,
          marginTop: 12,
        }}
      />
      <StyledText style={{ marginTop: 12, textAlign: 'center' }} variant="h3">
        Let us know if you meet :)
      </StyledText>
      <StyledText
        style={{
          textAlign: 'center',
          color: colors._newColors.typography.onyx,
        }}
      >
        Your feedback helps us learn and improve your matching experience. Your
        responses are private.
      </StyledText>
      <View
        style={{
          width: '100%',
          marginTop: 12,
        }}
      >
        <BaseButton label="Ok, got it" onPress={onDismiss} />
      </View>
    </View>
  );
};

export default NotMetSheet;
