import { Alert, FlatList, Linking, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { ResizeMode, Video } from 'expo-av';
import FastImage from 'react-native-fast-image';

import {
  BackIcon,
  BaseButton,
  IconButton,
  ScreenFrame,
  StyledText,
} from '@components';

import { colors, dimensions } from '@foundation';

import styles from './styles';
import { Props } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Camera, PermissionStatus } from 'expo-camera';
import { AnalyticsManager, EventEnum } from '@managers';

const VerificationInstructionsScreen = ({ navigation }: Props) => {
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const isFocused = useIsFocused();
  const instructions = [
    'Choose a well-lit environment',
    'Avoid harsh glare and backlighting',
    'Face the camera directly',
    'Remove sunglasses, caps, and masks',
  ];

  const renderBulletList = ({ item }) => {
    return (
      <StyledText
        style={styles.bulletItem}
        variant="b2-m"
      >{`\u2022 ${item}`}</StyledText>
    );
  };
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[8]),
  };

  const onPress = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerificationScreen,
      eventName: 'Verify Me Button',
    });

    const { status } = await Camera.requestCameraPermissionsAsync();
    if (status === PermissionStatus.GRANTED) {
      // navigation.navigate('CameraVerification');
    } else {
      Alert.alert(
        'This feature requires camera acess',
        'In order to verify your identity, we need access to your camera. Please go to your settings and enable camera access.',
        [
          {
            text: 'Not now',
            style: 'default',
          },
          {
            text: 'Open Settings',
            onPress: () => Linking.openSettings(),
            style: 'default',
          },
        ],
        { cancelable: false }
      );
    }
  };

  return (
    <ScreenFrame screenName="Verification screen">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <IconButton
            colorScheme="white"
            size="md"
            icon={
              <BackIcon
                color={colors._newColors.primary.yaleBlue}
                size={dimensions[4]}
              />
            }
            onPress={navigateToPreviousScreen}
          />
          <StyledText variant="h2">Steps</StyledText>
        </View>
        <StyledText variant="h4">To do</StyledText>
        <View style={styles.videoWrapper}>
          <FastImage
            style={styles.videoImageWrapper}
            source={{
              uri: 'https://vormir.schmooze.tech/app-assets/other/verification-demo-loader.jpeg',
            }}
          />

          <Video
            isLooping
            isMuted
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={isFocused}
            source={{
              uri: 'https://vormir.schmooze.tech/app-assets/other/verification-demo-video.webm',
            }}
            style={{
              flex: 1,
              backgroundColor: colors._newColors.common.transparent,
            }}
          />
        </View>
        <View style={styles.instructionWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
            style={styles.instructionImage}
          />
          <View>
            <StyledText variant="h4">Instructions</StyledText>
            <FlatList data={instructions} renderItem={renderBulletList} />
          </View>
        </View>

        <View
          style={{
            width: '100%',
            // position: 'absolute',
            // bottom: 0,
            // alignSelf: 'center',
            // marginBottom: dimensions[8],
            marginTop: dimensions[4],
          }}
        >
          <BaseButton label="Verify Me" onPress={onPress} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default VerificationInstructionsScreen;
