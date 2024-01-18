import { DeleteIcon, Divider, ShareIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';

const Footer = () => {
  return (
    <View style={styles.footerWrapper}>
      <Divider />
      <View style={styles.footerButtonWrapper}>
        <View style={styles.footerButton}>
          <ShareIcon color={colors.white} size={dimensions[6]} />
          <StyledText style={{ color: colors.white }}>Share</StyledText>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerButton}>
          <DeleteIcon
            color={colors.white}
            fillColor={colors.transparent}
            size={dimensions[6]}
          />
          <StyledText style={{ color: colors.white }}>Delete</StyledText>
        </View>
      </View>
    </View>
  );
};

export default Footer;
