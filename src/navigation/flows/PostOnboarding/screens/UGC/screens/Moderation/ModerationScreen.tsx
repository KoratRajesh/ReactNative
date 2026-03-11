import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import { BaseButton, ScreenFrame, StyledText } from '@components';
import { dimensions } from '@foundation';
import { useAppAssets, useFetchInitData } from '@hooks';

import styles from './styles';
import type { Props } from './types';

import { Guideline } from './components';

const ModerationScreen = ({ navigation }: Props) => {
  const wrapperStyles = { paddingTop: dimensions[27] };
  const { data } = useFetchInitData({
    select: (data) => data.ugcModerationGuidelines,
  });
  const { data: gif } = useAppAssets({
    select: (data) => data.gifs['moderation'],
  });
  const onProceed = () => {
    navigation.replace('MemeProfile', { canGoBack: false, firstUpload: true });
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.innerWrapper}>
          <FastImage source={{ uri: gif }} style={[styles.image, styles.gif]} />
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
              renderItem={({ item }) => <Guideline item={item} />}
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
