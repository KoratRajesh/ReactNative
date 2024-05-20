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
        paddingHorizontal: 20,
        alignItems: 'center',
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
        <StyledText
          variant="h3"
          style={{
            textAlign: 'center',
            marginTop: 12,
          }}
        >
          {`Is `}
          <StyledText
            variant="h3"
            style={{
              color: colors._newColors.primary.yaleBlue,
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
          color: colors._newColors.typography.onyx,
        }}
      >
        {`You won't be notified of each other's response. Feedback is private`}
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          gap: 20,
          marginTop: 12,
        }}
      >
        <Pressable
          style={{
            height: 36,

            flex: 1,
            borderRadius: 20,
            borderWidth: 1.2,
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors._newColors.others.blueL5,
            borderColor: colors._newColors.primary.yaleBlue,
          }}
          onPress={() => {
            onPressFeedback('YES');
          }}
        >
          <StyledText
            style={{
              color: colors._newColors.primary.yaleBlue,
            }}
          >
            Yes
          </StyledText>
        </Pressable>
        <Pressable
          style={{
            height: 36,

            flex: 1,
            borderRadius: 20,
            borderWidth: 1.2,
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors._newColors.others.blueL5,
            borderColor: colors._newColors.primary.yaleBlue,
          }}
          onPress={() => {
            onPressFeedback('NO');
          }}
        >
          <StyledText
            style={{
              color: colors._newColors.primary.yaleBlue,
            }}
          >
            No
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default WeMetQuestionSheet;
