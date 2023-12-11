import {
  ArrowIcon,
  BackWithShaftIcon,
  BaseButton,
  ScreenFrame,
  StyledText,
  TextButton,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { Dimensions, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const NeedABreakScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();

  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    paddingHorizontal: dimensions[5],
    flex: 1,
  };
  const { data: profile } = useUserDetailsQuery();
  const { mutateAsync } = useUserDetailsMutation();

  const onPressPause = () => {
    mutateAsync({
      pauseStatus: true,
    });
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'Home',
          params: {},
        },
      ],
    });
  };
  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon color={colors.tfBlue} size={dimensions[4]} />
            }
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
        <View
          style={{
            width: '100%',
            padding: 16,
            borderRadius: 20,
            // alignItems: 'center',
            backgroundColor: colors.white,
            gap: dimensions[4],
          }}
        >
          <FastImage
            source={require('@gif/delete-screen/pause-account.gif')}
            style={{
              width: '100%',
              aspectRatio: 303 / 200,
              borderRadius: 12,
            }}
          />
          <View
            style={{
              height: 128,
              width: 128,
              borderRadius: 64,
              position: 'absolute',
              backgroundColor: colors.red,
              borderColor: colors.white,
              borderWidth: 4,
              alignSelf: 'center',
              // overflow: 'hidden',
              top: (200 / 303) * (Dimensions.get('screen').width - 40) - 61,
            }}
          >
            <FastImage
              source={{ uri: profile?.userMedia[0].photoUrl }}
              style={{
                height: 120,
                width: 120,
                borderRadius: 60,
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
            variant="h2"
            style={{
              alignSelf: 'center',
              marginTop: 52,
            }}
          >
            Pause account
          </StyledText>
          <StyledText
            style={{
              textAlign: 'center',
            }}
          >
            Your profile won’t be shown to others and other profiles won’t be
            shown to you. You can unpause your account once you’re ready to date
            again :)
          </StyledText>
          <StyledText
            variant="h4"
            style={{
              textAlign: 'center',
            }}
          >
            🏝️ You can still enjoy memes 🏝️
          </StyledText>
          <BaseButton label="Pause account" onPress={onPressPause} />
          <View
            style={{
              alignSelf: 'center',
            }}
          >
            <TextButton
              colorScheme="red"
              icon={<ArrowIcon color={colors.cinnabarRed} />}
              label="No, delete my account"
              onPress={() => {
                console.log('delete');
              }}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default NeedABreakScreen;
