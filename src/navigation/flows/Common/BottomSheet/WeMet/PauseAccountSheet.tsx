import { ArrowIcon, BaseButton, StyledText, TextButton } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

const PauseAccountSheet = ({ onPressPreferences, onPressDismiss }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  return (
    <View>
      <View
        style={{
          alignContent: 'center',
          justifyContent: 'center',
        }}
      >
        <FastImage
          source={{
            uri: userMedia ? userMedia[0].photoUrl : '',
          }}
          style={{
            height: 124,
            width: 124,
            borderRadius: 62,
          }}
        />
        <View
          style={{
            height: 32,
            width: 32,
            borderRadius: 16,
            backgroundColor: colors.brightYellow,
            position: 'absolute',
            bottom: 8,
            borderColor: colors.white,
            borderWidth: 2.4,
            right: 0,
            padding: 8,
          }}
        >
          <FastImage
            source={require('@images/common/pause-icon.webp')}
            style={{
              flex: 1,
            }}
          />
        </View>
      </View>
      <StyledText>
        Pause your account if you start dating exclusively
      </StyledText>
      <StyledText>
        {`You can still swipe and chat with existing matches, but you won't see or
        be shown to new people.`}
      </StyledText>
      <BaseButton label="Ok,got it" onPress={onPressDismiss} />
      <TextButton
        icon={<ArrowIcon />}
        label="Go to preferences"
        onPress={onPressPreferences}
      />
    </View>
  );
};

export default PauseAccountSheet;
