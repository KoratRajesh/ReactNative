import { View, Text } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';

const UserProfileDetailsScreen = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  return (
    <View style={[styles.wrapper, wrapperStyles]}>
      <Text>UserProfileDetailsScreen</Text>
    </View>
  );
};

export default UserProfileDetailsScreen;
