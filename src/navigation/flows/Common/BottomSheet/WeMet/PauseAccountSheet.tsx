import { ArrowIcon, BaseButton, StyledText, TextButton } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import React from 'react';
import { View } from 'react-native';

const PauseAccountSheet = ({ onPressPreferences, onPressDismiss }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  return (
    <View
      style={{
        alignContent: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 12,
      }}
    >
      <View
        style={{
          alignContent: 'center',
          justifyContent: 'center',
        }}
      >
        <FastImage
          source={{
            uri: userMedia ? userMedia[0]?.photoUrl : '',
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
            backgroundColor: colors.semantics.cosmicYellowCosmicYellow,
            position: 'absolute',
            bottom: 4,
            alignContent: 'center',

            alignItems: 'center',
            right: 0,
            padding: 8,
          }}
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/common/pause-icon.webp')}
            style={{
              flex: 1,
              height: 16,
              width: 12,
            }}
          />
        </View>
      </View>
      <StyledText
        variant="h3"
        style={{
          textAlign: 'center',
        }}
      >
        Pause your account if you start dating exclusively
      </StyledText>
      <StyledText
        style={{
          textAlign: 'center',
          color: colors.typography.onyx,
        }}
      >
        {`You can still swipe and chat with existing matches, but you won't see or be shown to new people.`}
      </StyledText>
      <View
        style={{
          width: '100%',
        }}
      >
        <BaseButton label="Ok, got it" onPress={onPressDismiss} />
      </View>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <TextButton
          icon={<ArrowIcon size={16} />}
          label="Go to preferences"
          onPress={onPressPreferences}
        />
      </View>
    </View>
  );
};

export default React.memo(PauseAccountSheet);
