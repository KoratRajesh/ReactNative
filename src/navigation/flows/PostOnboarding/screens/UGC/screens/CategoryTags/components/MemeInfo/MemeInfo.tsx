import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import {
  AnimatedModal,
  RNVideo,
  RNVideoRef,
  Show,
  StyledText,
} from '@components';

import type { Props } from './types';
import styles from './styles';
import { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { CategorySeedNavigationProp } from '../../types';
import { ResizeMode } from 'expo-av';
import { colors } from '@foundation';

const MemeInfo = ({ imageUri, mime }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const navigation = useNavigation<CategorySeedNavigationProp>();

  const videoRef = useRef<RNVideoRef>(null);
  const isVideo = mime === 'video/mp4';
  const onPressItem = () => {
    if (!isVideo) {
      setIsModalVisible(true);
    } else {
      videoRef.current?.onPause();
      const meme = {
        bookmark: true,
        id: 0,
        shareUrl: imageUri,
        type: 'video' as 'image' | 'video',
        url: imageUri,
        ugcMemeId: 0,
        screen: 'UGC meme tag Screen',
      };

      navigation.navigate('Shared', {
        screen: 'SingleMeme',
        params: {
          meme: meme,
        },
      });
    }
  };

  useEffect(() => {
    navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
        setIsModalVisible(false);
      }
    });
  }, [navigation]);
  return (
    <>
      <Pressable style={styles.wrapper} onPress={onPressItem}>
        <Show
          when={!isVideo}
          fallback={
            <RNVideo
              ref={videoRef}
              repeat
              muted={!!true}
              paused={false}
              resizeMode={ResizeMode.COVER}
              source={{ uri: imageUri ?? '' }}
              videoStyles={styles.memeImage}
            />
          }
        >
          <FastImage source={{ uri: imageUri }} style={styles.memeImage} />
        </Show>
        <View style={styles.textGroup}>
          <StyledText variant="h4">What is this meme about?</StyledText>
          <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
            Select 1 or 2 categories
          </StyledText>
        </View>
      </Pressable>
      <Show when={isModalVisible}>
        <AnimatedModal
          showBlur
          uri={imageUri}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>
    </>
  );
};

export default MemeInfo;
