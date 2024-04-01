import { StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';

import Compliment from '../Compliment';

import { Props } from './types';
import styles from './styles';
import { calculateItemWitdh } from '../../../UGC/screens/UgcMemePreview/gridCalculator';
import { Blurhash } from 'react-native-blurhash';
const itemWidth = calculateItemWitdh(20, 6);
const MemesField = ({ meme, reactToMatch }: Props) => {
  const onPressSend = (message: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    reactToMatch({
      complimentedOnAsset: {
        id: meme?.ugcMemeId ?? 0,
        url: meme?.url ?? '',
      },
      message,
      section: 'UGC_MEMES',
      version: 2,
      meta: {
        ugcMemes: {
          id: meme?.ugcMemeId ?? 0,
          url: meme?.url ?? '',
          thumbnailUrl: meme?.thumbnailUrl ?? '',
          contentType: meme?.mediaType ?? '',
        },
      },
    });
  };

  return (
    <View style={{ gap: 12, flex: 1 }}>
      <View style={[styles.item, { width: itemWidth }]}>
        <Blurhash
          blurhash={meme?.contentBlurhash ?? ''}
          style={StyleSheet.absoluteFillObject}
        />
        <FastImage
          resizeMode="contain"
          source={{ uri: meme?.thumbnailUrl ?? '' }}
          style={styles.image}
        />
      </View>
      <View style={styles.compliment}>
        <Compliment section="memes" onPressSend={onPressSend} />
      </View>
    </View>
  );
};

export default MemesField;
