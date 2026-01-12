import { ProfileBoostIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const ActivateBoostBlueView = ({ onPressActivate, title }: Props) => {
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0]?.photoUrl,
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrapper}>
        <View style={styles.images}>
          <FastImage
            source={{ uri: profilePhoto }}
            style={styles.profilePhoto}
          />
          <FastImage
            source={require('@images/common/boost.webp')}
            style={styles.boostIcon}
          />
        </View>
        <StyledText style={styles.titleText} variant="b2-m">
          {title ?? `Activate boost after reacting to all the profiles`}
        </StyledText>
      </View>
      <Pressable style={styles.activateBoost} onPress={onPressActivate}>
        <ProfileBoostIcon color={colors.background.tidalGreen} />
        <StyledText style={styles.activeText}>Activate boost</StyledText>
      </Pressable>
    </View>
  );
};

export default ActivateBoostBlueView;
