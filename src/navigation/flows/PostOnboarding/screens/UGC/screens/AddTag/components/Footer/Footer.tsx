import { View } from 'react-native';
import { BaseButton, StyledText, UploadIcon } from '@components';
import { styles } from './styles';
import type { Props } from './types';
const Footer = ({ canPublish, isLoading, onPressUpload }: Props) => {
  return (
    <View style={styles.footer}>
      <StyledText style={styles.footerText} variant="b2-m">
        Tag Memes to publish
      </StyledText>
      <BaseButton
        icon={<UploadIcon />}
        isDisabled={!canPublish}
        isLoading={isLoading}
        label="Publish memes"
        onPress={onPressUpload}
      />
    </View>
  );
};

export default Footer;
