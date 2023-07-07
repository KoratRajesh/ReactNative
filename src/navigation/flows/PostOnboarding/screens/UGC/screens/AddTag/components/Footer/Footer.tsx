import { View } from 'react-native';
import { BaseButton, StyledText, UploadIcon } from '@components';
import { styles } from './styles';

const Footer = () => {
  return (
    <View style={styles.footer}>
      <StyledText style={styles.footerText} variant="b2-m">
        Tag Memes to publish
      </StyledText>
      <BaseButton icon={<UploadIcon />} label="Publish memes" />
    </View>
  );
};

export default Footer;
