import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';
import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/core';
import { MemeProfileNavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useFetchUgcProfile, useUploadMemesFromGallery } from '@hooks';

const MemeListFallback = ({ text }: Props) => {
  const { getMemeFromGallery } = useUploadMemesFromGallery();
  const { data } = useFetchUgcProfile({});
  const navigation = useNavigation<MemeProfileNavigationProp>();

  const onAddMemes = useCallback(async () => {
    const isUploadingFirstTime = data?.ugcUser.state === 'NO_UGC_MEME_UPLOADED';
    const maxFiles = isUploadingFirstTime ? 1 : 4;
    const images = await getMemeFromGallery({
      maxFiles,
      canUploadVideo: data?.ugcUser.permissions.uploads.video,
    });

    if (!images) return;
    setTimeout(() => {
      navigation.navigate('MemeTagging', {
        images: images.slice(0, maxFiles),
      });
    }, 0);
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Upload a meme',
    });
  }, [
    data?.ugcUser.permissions.uploads.video,
    data?.ugcUser.state,
    getMemeFromGallery,
    navigation,
  ]);

  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/UGCFlow/cat-box.webp')}
        style={styles.catBox}
      />
      <View style={{ gap: 12, flex: 1, paddingHorizontal: 20 }}>
        <StyledText
          style={[styles.metaText, { color: colors.onyxBlue }]}
          variant="b1-m"
        >
          No memes
        </StyledText>
        <StyledText
          style={[styles.metaText, { color: colors.black }]}
          variant="b1"
        >
          {text}
        </StyledText>
        <View style={{ alignSelf: 'center' }}>
          <BaseButton label="Add memes" size="sm" onPress={onAddMemes} />
        </View>
      </View>
    </View>
  );
};

export default MemeListFallback;
