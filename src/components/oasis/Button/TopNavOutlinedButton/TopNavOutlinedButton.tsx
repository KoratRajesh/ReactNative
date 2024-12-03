import { Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';

const TopNavOutlinedButton = ({ icon, onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      {icon}
    </Pressable>
  );
};

export default TopNavOutlinedButton;
