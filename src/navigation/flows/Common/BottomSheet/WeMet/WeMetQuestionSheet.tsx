import { StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { WeMetQuestionSheetProps } from './types';

const WeMetQuestionSheet = ({
  profilePic,
  name,
  onPressFeedback,
  variant,
}: WeMetQuestionSheetProps) => {
  return (
    <View
      style={{
        gap: 12,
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
        }}
      />
      {variant === 'normal' ? (
        <StyledText
          variant="h3"
          style={{
            textAlign: 'center',
            marginTop: 12,
          }}
        >
          {`Have you met ${name}?`}
        </StyledText>
      ) : (
        <StyledText variant="h3">
          {`Is `}
          <StyledText
            variant="h3"
            style={{
              color: colors.blueTypo,
            }}
          >
            {name}
          </StyledText>
          {` someone you'd like to see again? `}
        </StyledText>
      )}
      <StyledText
        variant="b1-m"
        style={{
          textAlign: 'center',
          color: colors.onyx,
        }}
      >
        {`You won't be notified of each other's response. Feedback is private`}
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <Pressable
          onPress={() => {
            onPressFeedback('yes');
          }}
        >
          <StyledText>Yes</StyledText>
        </Pressable>
        <Pressable
          onPress={() => {
            onPressFeedback('no');
          }}
        >
          <StyledText>No</StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default WeMetQuestionSheet;
