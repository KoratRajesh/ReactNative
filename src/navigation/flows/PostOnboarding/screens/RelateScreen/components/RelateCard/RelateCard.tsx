import { Image, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { colors } from '@foundation';
import { Show, StyledText, VideoContent } from '@components';

import { Props } from './types';
import styles from './styles';
import AvatarList from '../AvatarList';
import PlatformSection from '../PlatformSection';
import { ResizeMode } from 'expo-av';

const RelateCard = ({ memeInfo, onSharePress }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Image
        blurRadius={75}
        resizeMode="cover"
        source={{ uri: memeInfo.uri }}
        style={[styles.image, { position: 'absolute' }]}
      />
      <Show
        when={memeInfo.contentType == 'image'}
        fallback={
          <VideoContent
            resizeMode={ResizeMode.CONTAIN}
            source={{ uri: memeInfo.uri }}
            style={styles.image}
          />
        }
      >
        <FastImage
          resizeMode="contain"
          source={{ uri: memeInfo.uri }}
          style={styles.image}
        />
      </Show>
      <View style={styles.innerWrapper}>
        <StyledText style={{ color: colors.blueTypo }} variant="h3">
          Flaunt your vibe and make ‘em laugh?
        </StyledText>
        <View style={{ gap: 12 }}>
          <AvatarList onSharePress={onSharePress} />
          <PlatformSection memeInfo={memeInfo} />
        </View>
      </View>
    </View>
  );
};

export default RelateCard;
