import { BackWithShaftIcon, OutlinedText, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { MemeTaggingNavigationProp } from '../../types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

const Header = () => {
  const navigation = useNavigation<MemeTaggingNavigationProp>();
  const queryClient = useQueryClient();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      queryClient.invalidateQueries({
        exact: true,
        queryKey: QueryKeyGenerator.MemeTaggingData(),
      });
      navigation.goBack();
    }
  };
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        onPress={navigateToPrevScreen}
      />
      <OutlinedText variant="h2-pro">Tag the memes</OutlinedText>
    </View>
  );
};

export default Header;
