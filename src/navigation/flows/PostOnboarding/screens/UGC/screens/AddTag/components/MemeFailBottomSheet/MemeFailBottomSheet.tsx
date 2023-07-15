import { View } from 'react-native';
import { styles } from './styles';
import { BaseButton, StyledText, UploadIcon } from '@components';
import { Image } from 'expo-image';

const MemeFailBottomSheet = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h2">Upload Failed</StyledText>
      <Image
        source={require('@images/UGCFlow/errorDodge.webp')}
        style={{ height: 110, width: 160 }}
      />
      <StyledText style={{ textAlign: 'center', marginBottom: 12 }}>
        Your uploaded image has been failed. Please try again later.
      </StyledText>
      <View style={{ width: '100%' }}>
        <BaseButton icon={<UploadIcon />} label="Re Upload" size="lg" />
      </View>
    </View>
  );
};

export default MemeFailBottomSheet;
