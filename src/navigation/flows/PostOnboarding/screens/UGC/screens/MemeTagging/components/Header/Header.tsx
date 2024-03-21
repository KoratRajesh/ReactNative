import {
  BackWithShaftIcon,
  OutlinedText,
  ProgressBar,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { MemeTaggingNavigationProp } from '../../types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { useUgcTaggingHelpers } from '../../utils';

const Header = () => {
  const navigation = useNavigation<MemeTaggingNavigationProp>();
  const queryClient = useQueryClient();
  const { taggingProgress } = useUgcTaggingHelpers();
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
      <View style={styles.innerWrapper}>
        <TopNavIconButton
          icon={
            <BackWithShaftIcon color={colors.steelBlue} size={dimensions[4]} />
          }
          onPress={navigateToPrevScreen}
        />
        <OutlinedText variant="h2-pro">Tag the memes</OutlinedText>
      </View>
      <ProgressBar
        backgroundColor={colors.paleBlue}
        borderColor={colors.transparent}
        borderRadius={0}
        color={colors.steelBlue}
        progress={taggingProgress}
        variant="sm"
      />
    </View>
  );
};

export default Header;
