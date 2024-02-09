import { BaseButton, OutlinedText, ScreenFrame, StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';

const UnderageInitScreen = ({ navigation, route }: Props) => {
  const { modalData } = route.params;
  const navigateToIncognito = () => {
    navigation.navigate('Incognito');
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <OutlinedText variant="h1-pro">{modalData.title}</OutlinedText>
          <StyledText variant="h3">{modalData.body1}</StyledText>
        </View>
        <View style={styles.gifWrapper}>
          <FastImage
            source={{ uri: modalData.otherMeta.mediaUrl }}
            style={styles.gif}
          />
        </View>
        <StyledText>{modalData.body2}</StyledText>
        <View style={styles.buttonWrapper}>
          <BaseButton label={'Continue'} onPress={navigateToIncognito} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default UnderageInitScreen;
