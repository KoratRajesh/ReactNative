import { EditIcon, IconButton, PlusIcon, Show } from '@components';
import { borderWidths, dimensions } from '@foundation';
import { PhotoPlaceHolder } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/components';
import { Pressable, StyleSheet, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from 'react-native-fast-image';
import { EditButtonProps, PlusButtonProps, RenderCardProps } from './types';
import { styles } from './styles';

const ProofImageView = ({
  photoData,
  onPressPlusBotton,
  editPhoto,
  placeholderText,
}: RenderCardProps) => {
  const editImage = () => editPhoto(photoData);
  const status = photoData.status;
  const onPressPlus = () => {
    onPressPlusBotton();
  };
  const onClick = photoData.status === 'success' ? editImage : onPressPlus;
  return (
    <Pressable
      style={[
        styles.card,
        styles.nonEmptyCard,
        {
          borderWidth:
            status === 'initial' ? borderWidths.normal : borderWidths.zero,
        },
      ]}
      onPress={onClick}
    >
      <FastImage
        resizeMode="cover"
        source={{ uri: photoData?.local ?? '' }}
        style={[styles.image, { ...StyleSheet.absoluteFillObject }]}
      />
      <Show when={photoData.status === 'loading'}>
        <View style={[styles.image, styles.scrim]} />
      </Show>
      <Show when={photoData?.status === 'success'}>
        <EditButton onPress={editImage} />
      </Show>
      <Show when={photoData?.status !== 'success'}>
        <PlusButton picState={photoData} onPressPlusBotton={onPressPlus} />
      </Show>
      <Show
        when={
          photoData?.status !== 'loading' && photoData?.status !== 'success'
        }
      >
        <PhotoPlaceHolder placeholderText={placeholderText} />
      </Show>
    </Pressable>
  );
};

const EditButton = ({ onPress }: EditButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        icon={<EditIcon size={dimensions[2]} />}
        size="sm"
        onPress={onPress}
      />
    </View>
  );
};

const PlusButton = ({ onPressPlusBotton, picState }: PlusButtonProps) => {
  return (
    <View style={styles.plusButton}>
      <Show
        when={picState.status === 'loading'}
        fallback={
          <IconButton
            icon={<PlusIcon size={dimensions[4]} />}
            onPress={onPressPlusBotton}
          />
        }
      >
        <AnimatedLottieView
          autoPlay
          loop
          cacheComposition={false}
          source={require('@lottie/common/loader.json')}
          style={styles.loader}
        />
      </Show>
    </View>
  );
};

export default ProofImageView;
