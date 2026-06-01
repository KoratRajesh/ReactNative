import { StyleSheet, View } from 'react-native';
import { useCallback, useEffect } from 'react';
import type { IntroOptionType, Props } from './types';
import { IntroGuideWrapper } from '@navigation/flows/Common';
import { useInitDataMutation } from '@hooks';

const SchmoozeIntroGuide = ({ navigation }: Props) => {
  const { mutateAsync } = useInitDataMutation({});
  useEffect(() => {
    mutateAsync({ showNavIntro: true });
  }, [mutateAsync]);

  const onPressOption = useCallback(
    (type: IntroOptionType) => {
      navigation.navigate('SchmoozeIntroGuideStories', {
        initial: type,
      });
    },
    [navigation]
  );

  const onPressPlay = useCallback(() => {
    navigation.navigate('SchmoozeIntroGuideStories', {
      initial: 'swipe',
    });
  }, [navigation]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <View style={styles.wrapper}>
      <IntroGuideWrapper
        flow={'onboarding'}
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

export default SchmoozeIntroGuide;
