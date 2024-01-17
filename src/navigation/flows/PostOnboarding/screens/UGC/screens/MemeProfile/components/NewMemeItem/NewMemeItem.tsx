import { Modal, Pressable, View } from 'react-native';
import styles, { commonItemStyles } from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useRef, useState } from 'react';
import { ModalProperties } from '../../types';
import { UgcMeme } from '@types';
import MemeOptionsModal from '../MemeOptionsModal';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.288)',
  'rgba(0, 0, 0, 0.6264)',
];

const initialModalData: ModalProperties = {
  coordinates: {
    x: 0,
    y: 0,
    height: 188,
    width: 0,
  },
  showOptions: false,
  visible: false,
  index: 0,
};

const NewMemeItem = ({ item, index, onPress, disablePress = false }: Props) => {
  //   const [isMediaLoading, setIsMediaLoading] = useState(false);

  const [modalProperties, setModalProperties] =
    useState<ModalProperties>(initialModalData);
  const memeViewRef = useRef<View>(null);

  const openSingleMemeModal = useCallback(
    (meme: UgcMeme) => {
      console.log('openSingleMemeModal', meme);
      setTimeout(() => {
        if (memeViewRef.current) {
          memeViewRef.current.measure((_, __, width, height, pageX, pageY) => {
            setModalProperties({
              coordinates: {
                x: pageX,
                y: pageY,
                height,
                width,
              },
              showOptions: false,
              visible: true,
              meme,
              index,
            });
          });
        }
      }, 0);
    },
    [index]
  );

  const onPressMeme = useCallback(() => {
    if (onPress) {
      onPress(item);
    }
  }, [item, onPress]);

  const itemStyles = commonItemStyles(2, index);
  return (
    <>
      <Pressable
        ref={memeViewRef}
        disabled={disablePress}
        style={itemStyles}
        onLongPress={() => openSingleMemeModal(item)}
        onPress={onPressMeme}
      >
        <FastImage
          source={{ uri: item.url }}
          style={styles.memeMedia}
          //   onLoadEnd={() => setIsMediaLoading(false)}
          //   onLoadStart={() => setIsMediaLoading(true)}
        />
        <LinearGradient
          colors={gradientColors}
          end={{ x: 0, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.gradient}
        />
      </Pressable>
      <Modal
        transparent
        animationType="fade"
        visible={modalProperties?.visible}
      >
        <MemeOptionsModal
          modalProperties={modalProperties}
          onClose={() => {
            setModalProperties((prev) => ({
              ...prev,
              visible: false,
            }));
          }}
        />
      </Modal>
    </>
  );
};

export default NewMemeItem;
