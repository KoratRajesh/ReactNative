import { StyleSheet, View } from 'react-native';
import { useCallback } from 'react';
import type { IntroOptionType, Props } from './types';
import { IntroGuideWrapper } from '@navigation/flows/Common';

const IntroGuide = ({ navigation }: Props) => {
  const onPressClose = useCallback(() => {
    // allowGoBackRef.current = true;
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onPressOption = useCallback(
    (type: IntroOptionType) => {
      navigation.navigate('IntroGuideStories', {
        initial: type,
      });
    },
    [navigation]
  );

  const onPressPlay = useCallback(() => {
    navigation.navigate('IntroGuideStories', {
      initial: 'swipe',
    });
  }, [navigation]);

  // const allowGoBackRef = useRef(false);
  // useEffect(() => {
  //   const unsubscribe = navigation.addListener('beforeRemove', (e) => {
  //     if (allowGoBackRef.current) {
  //       return;
  //     }
  //     e.preventDefault();
  //   });
  //   return unsubscribe;
  // }, [navigation]);

  return (
    <View style={styles.wrapper}>
      <IntroGuideWrapper
        flow={'home'}
        onPressClose={onPressClose}
        onPressOption={onPressOption}
        onPressPlay={onPressPlay}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
});

export default IntroGuide;
