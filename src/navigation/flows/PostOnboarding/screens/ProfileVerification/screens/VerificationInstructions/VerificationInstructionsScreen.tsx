import { FlatList, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Video } from 'expo-av';
import { Image } from 'expo-image';

import {
  BackWithShaftIcon,
  Experimental_Button,
  IconButton,
  ScreenFrame,
  StyledText,
} from '@components';

import { dimensions } from '@foundation';

import styles from './styles';
import { Props } from './types';

const VerificationInstructionsScreen = ({ navigation }: Props) => {
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const isFocused = useIsFocused();
  const instructions = [
    'Choose well-lit environment',
    'Avoid harsh glare and backlighting',
    'Face the camera directly',
    'Remove sunglasses,caps and masks',
  ];

  const renderBulletList = ({ item }) => {
    return (
      <StyledText
        style={styles.bulletItem}
        variant="b2-m"
      >{`\u2022 ${item}`}</StyledText>
    );
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.header}>
          <IconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
        </View>
        <StyledText variant="h4">To do</StyledText>
        <View style={styles.videoWrapper}>
          <Video isLooping shouldPlay={isFocused} />
        </View>
        <View style={styles.instructionWrapper}>
          <Image
            contentFit="contain"
            source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
            style={styles.instructionImage}
          />
          <View>
            <StyledText variant="h4">Instructions</StyledText>
            <FlatList data={instructions} renderItem={renderBulletList} />
          </View>
        </View>
        <View style={{ width: '100%', position: 'absolute', marginBottom: '' }}>
          <Experimental_Button label="Verify Me" />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default VerificationInstructionsScreen;
