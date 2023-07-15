import { View } from 'react-native';
import { Image } from 'expo-image';
import { BaseButton, StyledText, UploadIcon } from '@components';

const MemeListFallback = ({ onAddMemes }) => {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        gap: 20,
      }}
    >
      <Image
        source={require('@images/UGCFlow/catBox.webp')}
        style={{ height: 138, width: 166 }}
      />
      <StyledText style={{ textAlign: 'center' }} variant="b1">
        No memes uploaded yet. We are missing your cat memes{' '}
      </StyledText>
      <BaseButton
        icon={<UploadIcon />}
        label="Upload a Meme"
        size="sm"
        onPress={onAddMemes}
      />
    </View>
  );
};

export default MemeListFallback;
