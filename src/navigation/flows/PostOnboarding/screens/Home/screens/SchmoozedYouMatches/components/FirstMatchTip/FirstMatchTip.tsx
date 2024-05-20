import { CrossIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { useEffect, useState } from 'react';

const FirstMatchTip = () => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const initialState = config ? !config?.firstSchmoozedYou.matchId : false;
  const [showTip, setShowTip] = useState(false);
  const { mutate } = useInitDataMutation({
    onSuccess: () => {
      setShowTip(false);
    },
  });

  useEffect(() => {
    setShowTip(initialState);
  }, [initialState]);

  return (
    <Show fallback={null} when={showTip}>
      <View style={styles.wrapper}>
        <View style={styles.leftImageWrapper}>
          <FastImage
            source={require('@images/schmoozed-you-matches-screen/bulb-with-sparkles.webp')}
            style={{ width: 20, height: 24 }}
          />
        </View>
        <StyledText style={{ flex: 1 }} variant="b2-m">
          If you{' '}
          <StyledText
            style={{ color: colors._newColors.semantics.aquaGreen }}
            variant="b2-m"
          >
            Schmooze
          </StyledText>{' '}
          ‘em back, it’s a match! Tap the photo to see their profile 🙂
        </StyledText>
        <Pressable
          style={styles.crossIcon}
          onPress={() => {
            if (config) {
              mutate({
                firstSchmoozedYou: {
                  matchId: -1,
                  reaction: 'cross',
                },
              });
            }
          }}
        >
          <CrossIcon
            color={colors._newColors.primary.yaleBlue}
            size={dimensions[6]}
          />
        </Pressable>
      </View>
    </Show>
  );
};

export default FirstMatchTip;
