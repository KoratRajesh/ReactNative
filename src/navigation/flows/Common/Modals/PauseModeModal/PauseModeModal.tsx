import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { convertBase100ToHex } from '@utils';
import { useEffect } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PauseModeModal = ({ onDismiss }) => {
  const { bottom } = useSafeAreaInsets();
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PauseAccountPopUp,
      eventName: 'Appeared',
    });
  }, []);

  return (
    <>
      <Pressable
        style={{
          flex: 1,
          backgroundColor:
            colors._newColors.common.black + convertBase100ToHex(50),
        }}
        onPress={onDismiss}
      />
      <View
        style={{
          backgroundColor: colors._newColors.common.white,
          borderRadius: 20,
          left: 20,
          width: Dimensions.get('screen').width - 40,
          bottom: bottom + 20,
          position: 'absolute',
          padding: 24,
          alignContent: 'center',
          justifyContent: 'center',
          gap: 12,
          alignItems: 'center',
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
              backgroundColor:
                colors._newColors.semantics.cosmicYellowCosmicYellow,
              position: 'absolute',
              bottom: 8,
              borderColor: colors._newColors.common.white,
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
        <StyledText
          variant="h3"
          style={{
            marginTop: 12,
          }}
        >
          {`You've paused your account`}
        </StyledText>
        <StyledText
          style={{
            textAlign: 'center',
            marginBottom: 12,
          }}
        >
          {
            'Your profile won’t be shown to others and other profiles won’t be shown to you. You can still swipe memes :)'
          }
        </StyledText>
        <View style={{ width: '100%' }}>
          <BaseButton label={'Ok, got it!'} onPress={onDismiss} />
        </View>
      </View>
    </>
  );
};

export default PauseModeModal;
