import { View } from 'react-native';
import { Image } from 'expo-image';

import { dimensions } from '@foundation';

import {
  CrossIcon,
  Experimental_IconButton as ExperimentalIconButton,
  PlusIcon,
  Show,
} from '@components';

import { styles } from './styles';

import type { CrossButtonProps, PlusButtonProps, Props } from './types';

const PhotoRender = ({ picsList, setPicsList, onPressPlusBotton }: Props) => {
  const removePhoto = (index: number) => {
    setPicsList((prevItems) =>
      prevItems.map((pic, i) => (i === index ? '' : pic))
    );
  };

  return (
    <View style={styles.photoPickerCards}>
      <View style={styles.card}>
        <Image
          contentFit="cover"
          style={styles.image}
          source={
            !picsList[0]
              ? require('@images/Onboarding/UserPlaceholder.png')
              : picsList[0]
          }
        />
        <Show when={!!picsList[0]}>
          <CrossButton onPress={() => removePhoto(0)} />
        </Show>
        <Show when={!picsList[0]}>
          <PlusButton onPressPlusBotton={onPressPlusBotton} />
        </Show>
      </View>
      <View style={styles.card}>
        <Image
          contentFit="cover"
          style={styles.image}
          source={
            !picsList[1]
              ? require('@images/Onboarding/UserPlaceholder.png')
              : picsList[0]
          }
        />
        <Show when={!!picsList[1]}>
          <CrossButton onPress={() => removePhoto(1)} />
        </Show>
        <Show when={!picsList[1]}>
          <PlusButton onPressPlusBotton={onPressPlusBotton} />
        </Show>
      </View>
    </View>
  );
};

const CrossButton = ({ onPress }: CrossButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <ExperimentalIconButton
        icon={<CrossIcon size={dimensions[2]} />}
        wrapperStyles={{ height: dimensions[5] }}
        onPress={onPress}
      />
    </View>
  );
};

const PlusButton = ({ onPressPlusBotton }: PlusButtonProps) => {
  return (
    <View style={styles.plusButton}>
      <ExperimentalIconButton
        icon={<PlusIcon size={dimensions[4]} />}
        onPress={onPressPlusBotton}
      />
    </View>
  );
};
export default PhotoRender;
