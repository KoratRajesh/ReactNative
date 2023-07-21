import { borderRadii, colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { StyledText } from '@components';
import { Props } from './types';

const ProfileVerificationTile = ({ onPress }: Props) => {
  return (
    <Pressable
      style={{
        padding: dimensions[4],
        flexDirection: 'row',
        backgroundColor: colors.white,
        borderRadius: borderRadii['sm'],
      }}
      onPress={onPress}
    >
      <Image />
      <StyledText variant="b1-m">Verify your profile</StyledText>
      <View style={{ flex: 1 }} />
      <StyledText style={{ color: colors.blueTypo }} variant="b1-m">
        Verify &gt;
      </StyledText>
    </Pressable>
  );
};

export default ProfileVerificationTile;
