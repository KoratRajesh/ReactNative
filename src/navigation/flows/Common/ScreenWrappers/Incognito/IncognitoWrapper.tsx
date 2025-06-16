import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackWithShaftIcon, ScreenFrame, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';

import { IncognitoCard } from './components';
import styles from './styles';
import { Props } from './types';

const IncognitoWrapper = ({
  navigateToPrevScreen,
  onPressIncognito,
}: Props) => {
  const { top } = useSafeAreaInsets();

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

export default IncognitoWrapper;
