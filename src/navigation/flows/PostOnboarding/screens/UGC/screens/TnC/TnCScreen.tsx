import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenFrame } from '@components';
import { dimensions } from '@foundation';
import { styles } from './styles';

const TnCScreen = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Text>TnCScreen</Text>
      </View>
    </ScreenFrame>
  );
};

export default TnCScreen;
