import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { BaseButton, ScreenFrame, StyledText } from '@components';
import { dimensions } from '@foundation';
import { useFetchInitData } from '@hooks';

import styles from './styles';
import type { Props } from './types';

import { Guideline } from './components';

const ModerationScreen = ({ navigation }: Props) => {
  const wrapperStyles = { paddingTop: dimensions[27] };
  const { data } = useFetchInitData({
    select: (data) => data.ugcModerationGuidelines,
  });
  const onProceed = () => {
    navigation.replace('MemeProfile', { canGoBack: false, firstUpload: true });
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.innerWrapper}>
          <FastImage
            style={[styles.image, styles.gif]}
            source={{
              uri: 'https://vormir.schmooze.tech/app-assets/gifs/moderation.gif',
            }}
          />
          <View style={styles.textWrapper}>
            <StyledText variant="h2">Your meme is in moderation</StyledText>
            <StyledText style={styles.subtext}>
              It will be rejected if the content is obscene, explicit,
              sensitive, or violent.
            </StyledText>
          </View>
          <View style={styles.flatlistContainer}>
            <FlatList
              data={data}
              renderItem={Guideline}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton label="Ok, got it" onPress={onProceed} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default ModerationScreen;
