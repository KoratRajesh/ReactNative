import { ArrowIcon, StyledText, TextButton } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const CommunityGuidelinesSheet = ({ onPressEdit }: Props) => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      communityHandleName: data.communityHandleName,
      userMedia: data.userMedia,
    }),
  });

  const uri = userData ? userData.userMedia[0]?.photoUrl : '';
  return (
    <View style={styles.wrapper}>
      <StyledText variant="b2-m">
        This is your auto-generated anonymous handle, which will be your
        identity in this group.
      </StyledText>
      <View style={styles.handleContainer}>
        <View style={styles.handleInfo}>
          <FastImage source={{ uri }} style={styles.avatar} />
          <StyledText>{userData?.communityHandleName ?? ''}</StyledText>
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
