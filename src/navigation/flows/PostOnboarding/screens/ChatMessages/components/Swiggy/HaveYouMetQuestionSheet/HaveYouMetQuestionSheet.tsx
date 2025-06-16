import { StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { HaveYouMetQuestionSheetProps } from '../types';

const HaveYouMetQuestionSheet = ({
  profilePic,
  name,
  onPressFeedback,
  variant,
}: HaveYouMetQuestionSheetProps) => {
  const PROFILE_SIZE = 60;
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  return (
    <View
      style={{
        gap: 12,
        paddingHorizontal: 20,
        paddingTop: 12,
        alignItems: 'center',
      }}
    >
      <View style={{ alignItems: 'center', flexDirection: 'row' }}>
        <FastImage
          source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
          style={{
            height: PROFILE_SIZE,
            width: PROFILE_SIZE,
            borderRadius: PROFILE_SIZE / 2,
            borderColor: colors.background.white,
            borderWidth: 2,
            zIndex: 2,
          }}
        />
        <FastImage
          source={{
            uri: profilePic,
          }}
          style={{
            height: PROFILE_SIZE,
            width: PROFILE_SIZE,
            borderRadius: PROFILE_SIZE / 2,
            borderWidth: 2,
            borderColor: colors.background.white,
            marginLeft: -15,
          }}
        />
      </View>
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
              color: colors.primary.yaleBlue,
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
          color: colors.typography.onyx,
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
            backgroundColor: colors.primary.blueShadesBlue_10,
            borderColor: colors.primary.yaleBlue,
          }}
          onPress={() => {
            onPressFeedback('YES');
          }}
        >
          <StyledText
            style={{
              color: colors.primary.yaleBlue,
            }}
          >
            Yess!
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
            backgroundColor: colors.primary.blueShadesBlue_10,
            borderColor: colors.primary.yaleBlue,
          }}
          onPress={() => {
            onPressFeedback('NO');
          }}
        >
          <StyledText
            style={{
              color: colors.primary.yaleBlue,
            }}
          >
            Not yet
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default HaveYouMetQuestionSheet;
