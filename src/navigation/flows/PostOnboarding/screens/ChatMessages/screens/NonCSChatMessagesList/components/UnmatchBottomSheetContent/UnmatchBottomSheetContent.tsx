import { BaseButton, StyledText } from '@components';

import { Image } from 'expo-image';
import { View } from 'react-native';
import styles from './styles';

import { Props } from './types';

const UnmatchBottomSheetContent = ({ onUnmatch }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Image source={require('@images/chat-screen/unmatch.webp')} />
      <StyledText>Are you sure you want to unmatch this user?</StyledText>
      <StyledText>
        This means neither of you will see or contact each other on schmooze
        again
      </StyledText>
      <View style={styles.buttonWrapper}>
        <BaseButton label="Unmatch" onPress={onUnmatch} />
      </View>
    </View>
  );
};

export default UnmatchBottomSheetContent;
