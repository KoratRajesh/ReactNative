import { View } from 'react-native';
import { ScreenFrame } from '@components';

import { Header } from './components';
import styles from './styles';
import { Props } from './types';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const UgcActions = ({ navigation }: Props) => {
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(dimensions[12], top) };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={wrapperStyles}>
          <Header navigateToPrevScreen={navigateToPrevScreen} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default UgcActions;
