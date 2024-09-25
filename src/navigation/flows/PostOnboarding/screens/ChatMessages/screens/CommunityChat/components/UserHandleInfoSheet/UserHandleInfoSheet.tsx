import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ArrowIcon, StyledText, TextButton } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';

const uri =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/chat/women-group-1.webp';

const CommunityGuidelinesSheet = ({ onPressEdit }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Little things you should know</StyledText>
      <View style={styles.handleContainer}>
        <View style={styles.handleInfo}>
          <FastImage source={{ uri }} style={styles.avatar} />
          <StyledText>superstar</StyledText>
          <FastImage
            source={require('@images/profile-verification-screen/verified-icon.webp')}
            style={styles.verifyIcon}
          />
        </View>
        <TextButton
          icon={<ArrowIcon color={colors.primary.yaleBlue} />}
          label="Edit"
          onPress={onPressEdit}
        />
      </View>
    </View>
  );
};

export default CommunityGuidelinesSheet;
