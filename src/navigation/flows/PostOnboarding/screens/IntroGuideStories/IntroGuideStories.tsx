import { StyleSheet, View } from 'react-native';
import { useCallback } from 'react';
import type { Props } from './types';
import { IntroGuideStoriesWrapper } from '@navigation/flows/Common';

const IntroGuideStories = ({ navigation, route }: Props) => {
  const { initial } = route.params;

  const onPressCloseOrSkip = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onPressNext = useCallback(() => {}, []);
  const onPressPrev = useCallback(() => {}, []);

  return (
    <View style={styles.wrapper}>
      <IntroGuideStoriesWrapper
        flow={'home'}
        initial={initial}
        onPressCloseOrSkip={onPressCloseOrSkip}
        onPressNext={onPressNext}
        onPressPrev={onPressPrev}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
});

export default IntroGuideStories;
