import FastImage from '@d11/react-native-fast-image';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsMutation } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';

const IncognitoModeOffNudgeCard = ({
  bgColor,
  onPressOff,
}: {
  bgColor?: string;
  onPressOff: () => void;
}) => {
  const { mutateAsync: mutateAsyncUserDetails } = useUserDetailsMutation({});
  const queryClient = useQueryClient();

  const onPressTurnOffIncognito = () => {
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        return {
          ...oldData,
          incognitoStatus: false,
        };
      }
    );
    mutateAsyncUserDetails({ incognitoStatus: false });
    onPressOff();
  };

  return (
    <View
      style={[styles.incognitoWrap, bgColor && { backgroundColor: bgColor }]}
    >
      <FastImage
        resizeMode="contain"
        source={require('@images/incognito/mask.webp')}
        style={styles.maskIcon}
      />
      <StyledText style={styles.incognitoText} variant="b2-m">
        You’re Incognito - so no one can like you first. Swipe memes and
        Schmooze to get matches.
      </StyledText>
      <Pressable style={styles.turnOffWrap} onPress={onPressTurnOffIncognito}>
        <StyledText style={styles.turnOff} variant="b2-m">
          Turn off
        </StyledText>
        <ArrowIcon color={colors.primary.blueShadesBlue_3} size={12} />
      </Pressable>
    </View>
  );
};

export default IncognitoModeOffNudgeCard;
