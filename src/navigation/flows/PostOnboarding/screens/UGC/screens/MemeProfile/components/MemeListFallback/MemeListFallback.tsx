import { Dimensions, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BaseButton, StyledText, UploadIcon } from '@components';
import { colors } from '@foundation';

const MemeListFallback = ({ onAddMemes }) => {
  return (
    <View
      style={{
        // alignItems: 'center',
        marginTop: 90,
        flex: 1,
        gap: 8,
      }}
    >
      <FastImage
        source={require('@images/UGCFlow/catBox.webp')}
        style={{
          height: 138,
          width: Dimensions.get('screen').width / 2,
          left: (Dimensions.get('screen').width - 138) / 2,
          borderColor: colors.red,
        }}
      />
      <StyledText
        style={{ textAlign: 'center', marginBottom: 16 }}
        variant="b1"
      >
        No memes uploaded yet
      </StyledText>
      <View style={{ alignSelf: 'center' }}>
        <BaseButton
          icon={<UploadIcon />}
          label="Upload a Meme"
          size="sm"
          onPress={onAddMemes}
        />
      </View>
    </View>
  );
};

export default MemeListFallback;
