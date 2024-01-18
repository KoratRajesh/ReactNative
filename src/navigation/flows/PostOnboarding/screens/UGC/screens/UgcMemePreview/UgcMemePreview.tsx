import { useCallback } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';

const UgcMemePreview = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const navigateToPreviousScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  return (
    <View style={styles.wrapper}>
      <View style={wrapperStyles}>
        <Header
          index={route.params.index + 1}
          navigateToPreviousScreen={navigateToPreviousScreen}
        />
      </View>
      <View style={styles.innerWrapper}>
        <View />
      </View>
      <Footer />
    </View>
  );
};

export default UgcMemePreview;
