import { BaseButton, StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';

const ChatWithUsSection = ({ onPressChatWithUs }: Props) => {
  return (
    <View style={styles.chatWithUsContainer}>
      <StyledText variant="b2-m">Still need support?</StyledText>
      <BaseButton
        label="Chat with us"
        size="xs"
        variant="outline"
        icon={
          <FastImage
            source={require('@images/chat-list-screen/help-blue.webp')}
            style={styles.helpline}
          />
        }
        onPress={onPressChatWithUs}
      />
    </View>
  );
};

export default ChatWithUsSection;
