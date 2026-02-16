// Compliment View for Photos, Artists and WatchList

import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { Props } from './types';
import { Image, View } from 'react-native';
import { Show, StyledText } from '@components';

const CommonCompliment = ({
  assetAspectRatio,
  caption,
  url,
  isVideo,
  isSelfMessage = false,
}: Props) => {
  const hasCaption = (caption ?? '').length > 0;
  return (
    <View>
      <Image
        blurRadius={50}
        resizeMode="cover"
        source={{ uri: url }}
        style={[
          styles.complimentAsset,
          { aspectRatio: assetAspectRatio, position: 'absolute' },
        ]}
      />
      <FastImage
        resizeMode="contain"
        source={{
          uri: url,
        }}
        style={[
          styles.complimentAsset,
          { aspectRatio: assetAspectRatio },
          hasCaption && {
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
          },
        ]}
      />
      <Show when={isVideo}>
        <FastImage
          source={require('@images/UGCFlow/MemePreview.webp')}
          style={styles.playIcon}
        />
      </Show>
      <Show when={hasCaption}>
        <View
          style={[styles.captionView, isSelfMessage && styles.selfCaptionView]}
        >
          <StyledText style={styles.captionText} variant="b2-m">
            {caption}
          </StyledText>
        </View>
      </Show>
    </View>
  );
};

export default CommonCompliment;
