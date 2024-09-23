import { View } from 'react-native';
import { CommunityCard } from './components';
import styles from './styles';

const CommunityTab = () => {
  return (
    <View style={styles.wrapper}>
      <CommunityCard />
    </View>
  );
};

export default CommunityTab;
