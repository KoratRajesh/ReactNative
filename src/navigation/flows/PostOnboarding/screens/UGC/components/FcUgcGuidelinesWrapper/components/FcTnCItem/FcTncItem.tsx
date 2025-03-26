import { View } from 'react-native';
import { StyledText } from '@components';
import { styles } from './styles';
import { Props } from './types';

const FcTncItem = ({ item }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="b2">
        {item.text}
      </StyledText>
    </View>
  );
};

export default FcTncItem;
