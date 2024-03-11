import { View } from 'react-native';
import { BaseButton, StyledText, UploadIcon } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { useUgcTaggingHelpers } from '../../utils';
const Footer = ({ isLoading, onPressUpload }: Props) => {
  const { isDataPublishable } = useUgcTaggingHelpers();
  return (
    <View style={styles.footer}>
      <StyledText style={styles.footerText} variant="b2-m">
        Tag all memes to publish
      </StyledText>
      <BaseButton
        icon={<UploadIcon />}
        isDisabled={!isDataPublishable || isLoading}
        isLoading={isLoading}
        label="Publish memes"
        onPress={onPressUpload}
      />
    </View>
  );
};

export default Footer;
