import { BaseButton, OutlinedText, ScreenFrame, StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';
import { useUserDetailsQuery } from '@hooks';

const UnderageInitScreen = ({ navigation, route }: Props) => {
  const { initData } = route.params;
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const navigateToNextScreen = () => {
    navigation.navigate('PhotoUpload', {
      incognitoStatus: incognitoStatus ?? false,
    });
    // navigation.navigate('ProfileEdit');
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <OutlinedText variant="h1-pro">{initData.title}</OutlinedText>
          <StyledText variant="h3">{initData.body1}</StyledText>
        </View>
        <View style={styles.gifWrapper}>
          <FastImage
            source={{ uri: initData.otherMeta.mediaUrl }}
            style={styles.gif}
          />
        </View>
        <StyledText>{initData.body2}</StyledText>
        <View style={styles.buttonWrapper}>
          <BaseButton label={'Continue'} onPress={navigateToNextScreen} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default UnderageInitScreen;
