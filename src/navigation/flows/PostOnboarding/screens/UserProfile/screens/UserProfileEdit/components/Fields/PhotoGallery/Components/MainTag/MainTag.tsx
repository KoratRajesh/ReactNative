import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';

const MainTag = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="c1-m">
        Main photo
      </StyledText>
    </View>
  );
};

export default MainTag;
