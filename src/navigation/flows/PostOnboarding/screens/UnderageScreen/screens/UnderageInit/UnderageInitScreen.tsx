import { BaseButton, OutlinedText, ScreenFrame, StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';

const UnderageInitScreen = ({ navigation, route }: Props) => {
  const { initData } = route.params;
  const navigateToIncognito = () => {
    navigation.navigate('MatchPreferencesInit');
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
          <BaseButton label={'Continue'} onPress={navigateToIncognito} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default UnderageInitScreen;
