import { StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Props } from './types';
import styles from './styles';
import { calculateItemWitdh } from '../../../UGC/screens/UgcMemePreview/gridCalculator';
import { Blurhash } from 'react-native-blurhash';
import { useEffect } from 'react';
import { useUpdateComplimentData } from '../../hooks';
import { Compliment } from '@types';
const itemWidth = calculateItemWitdh(20, 6);
const MemesField = ({ meme }: Props) => {
  const { updateComplimentData } = useUpdateComplimentData();
  useEffect(() => {
    const compliment: Omit<Compliment, 'message'> = {
      complimentedOnAsset: {
        id: meme?.ugcMemeId ?? 0,
        url: meme?.url ?? '',
      },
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
    };
    updateComplimentData(compliment, 'UGC_MEMES');
  }, [
    meme?.mediaType,
    meme?.thumbnailUrl,
    meme?.ugcMemeId,
    meme?.url,
    updateComplimentData,
  ]);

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
    </View>
  );
};

export default MemesField;
