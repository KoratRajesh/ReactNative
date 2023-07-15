import { Dimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { BaseButton, StyledText, UploadIcon } from '@components';

const MemeListFallback = ({ onAddMemes }) => {
  return (
    <View
      style={{
        alignItems: 'center',
        marginTop: 90,
        flex: 1,
        gap: 8,
      }}
    >
      <Image
        source={require('@images/UGCFlow/catBox.webp')}
        style={{ height: 138, width: Dimensions.get('screen').width / 2 }}
      />
      <StyledText
        style={{ textAlign: 'center', marginBottom: 16 }}
        variant="b1"
      >
        No memes uploaded yet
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
