import { Image, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { AnimatedModal, Show, StyledText } from '@components';

import type { Props } from './types';
import styles from './styles';
import { useEffect, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { CategorySeedNavigationProp } from '../../types';

import { colors } from '@foundation';
import { useFetchAllUgcTags } from '@hooks';

const MemeInfo = ({ imageUri, mime }: Props) => {
  const { data: allTags } = useFetchAllUgcTags();
  const categoryMax = useMemo(() => {
    return allTags?.memeVibeSeeds.selectMax ?? 0;
  }, [allTags]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const navigation = useNavigation<CategorySeedNavigationProp>();

  const isVideo = mime === 'video/mp4';
  const onPressItem = () => {
    if (!isVideo) {
      setIsModalVisible(true);
    } else {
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
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
        setIsModalVisible(false);
      }
    });
    return listener;
  }, [navigation]);
  return (
    <>
      <Pressable style={styles.wrapper} onPress={onPressItem}>
        <Show
          when={!isVideo}
          fallback={
            <Image
              resizeMode="cover"
              source={{ uri: imageUri }}
              style={styles.memeImage}
            />
          }
        >
          <FastImage source={{ uri: imageUri }} style={styles.memeImage} />
        </Show>
        <View style={styles.textGroup}>
          <StyledText variant="h4">What is this meme about?</StyledText>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            {`Upto ${categoryMax} tags you can add`}
          </StyledText>
        </View>
      </Pressable>
      <Show when={isModalVisible}>
        <AnimatedModal
          showBlur
          statusBarTranslucent
          uri={imageUri}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>
    </>
  );
};

export default MemeInfo;
