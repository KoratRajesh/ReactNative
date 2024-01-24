import { View, Text } from 'react-native';
import { Props } from './types';
import styles from './styles';

const MyMemesPreview = ({ navigation }: Props) => {
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  console.log('MyMemesPreview', navigateToPrevScreen);
  return (
    <View style={styles.wrapper}>
      <Text>MyMemesPreview</Text>
    </View>
  );
};

export default MyMemesPreview;
