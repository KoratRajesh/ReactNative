import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackWithShaftIcon, ScreenFrame, TopNavIconButton } from '@components';
import { useQueryClient } from '@providers';
import { dimensions } from '@foundation';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';

import { IncognitoCard } from './components';
import styles from './styles';
import { Props } from './types';

const IncognitoScreen = ({ navigation }: Props) => {
  const client = useQueryClient();
  const { top } = useSafeAreaInsets();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const onPressIncognito = () => {
    client.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        return {
          ...oldData,
          incognitoStatus: true,
        };
      }
    );

    navigation.navigate('PhotoUpload', { incognitoStatus: true });
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.backIcon, { top: top + 20 }]}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            onPress={navigateToPrevScreen}
          />
        </View>
        <View>
          <IncognitoCard onPressIncognito={onPressIncognito} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default IncognitoScreen;
