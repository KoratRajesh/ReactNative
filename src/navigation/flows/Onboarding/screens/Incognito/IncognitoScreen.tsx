import { View } from 'react-native';
import { BackWithShaftIcon, ScreenFrame, TopNavIconButton } from '@components';

import { IncognitoCard } from './components';
import styles from './styles';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';

const IncognitoScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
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
          <IncognitoCard />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default IncognitoScreen;
