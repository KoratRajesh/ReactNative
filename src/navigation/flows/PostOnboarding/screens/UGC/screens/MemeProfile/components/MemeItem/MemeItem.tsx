import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';

import { Show, StyledText } from '@components';

import { styles } from './styles';
import type { Props } from './types';
import { UgcMeme } from '@types';
import { useCallback, useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { dimensions } from '@foundation';
import MemeOptionsModal from '../MemeOptionsModal';
import { ModalProperties } from '../../types';

const initialModalData: ModalProperties = {
  coordinates: {
    x: 0,
    y: 0,
    height: 188,
    width: 0,
  },
  showOptions: false,
  visible: false,
};

const MemeItem = ({ item, disablePress = false, onPress }: Props) => {
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  const [modalProperties, setModalProperties] =
    useState<ModalProperties>(initialModalData);
  const memeViewRef = useRef<View>(null);

  const openSingleMemeModal = useCallback((meme: UgcMeme) => {
    setTimeout(() => {
      if (memeViewRef.current) {
        memeViewRef.current.measure((_, __, width, height, pageX, pageY) => {
          console.log({ pageX, pageY, height });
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
          });
        });
      }
    }, 0);
  }, []);

  const onPressMeme = useCallback(() => {
    if (onPress) {
      onPress(item);
    }
  }, [item, onPress]);

  return (
    <>
      <Pressable
        ref={memeViewRef}
        disabled={disablePress}
        onLongPress={() => openSingleMemeModal(item)}
        onPress={onPressMeme}
      >
        <FastImage
          key={item.url}
          style={styles.media}
          source={
            item.url.slice(-3) === 'mp4'
              ? { uri: item.url.slice(0, -3) + 'jpeg' }
              : { uri: item.url }
          }
          onLoadEnd={() => setIsMediaLoading(false)}
          onLoadStart={() => setIsMediaLoading(true)}
        />
        <Show when={isMediaLoading}>
          <View style={{ position: 'absolute', left: '50%', top: '50%' }}>
            <ActivityIndicator />
          </View>
        </Show>
        <Show when={!isMediaLoading}>
          <View style={{ position: 'absolute', bottom: 0 }}>
            <MetaInfo item={item} />
          </View>
        </Show>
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

const MetaInfo = ({ item }: { item: UgcMeme }) => {
  return (
    <View style={styles.memeinfo}>
      <LinearGradient
        end={{ x: 0, y: 1 }}
        start={{ x: 0, y: 0 }}
        colors={[
          'rgba(0, 0, 0, 0)',
          'rgba(0, 0, 0, 0.288)',
          'rgba(0, 0, 0, 0.6264)',
        ]}
        style={{
          ...StyleSheet.absoluteFillObject,
          borderBottomLeftRadius: dimensions[3],
          borderBottomRightRadius: dimensions[3],
          marginLeft: 4,
          bottom: 1,
          top: -dimensions[3],
          width: (Dimensions.get('screen').width - 20) / 2,
        }}
      />
      <Show when={item.state === 'IN_CONTENT_MODERATION'}>
        <View style={styles.memeModerationInfo}>
          <FastImage
            source={require('@images/UGCFlow/clock-circle.webp')}
            style={styles.memeInfoIcon}
          />
          <StyledText style={styles.memeInfoText} variant="c1-m">
            In Moderation
          </StyledText>
        </View>
      </Show>
      <Show
        when={item.state === 'DUPLICATE' || item.state === 'REJECTED'}
        fallback={
          <View style={styles.memeInfoItem}>
            <FastImage
              source={require('@images/UGCFlow/Eye.webp')}
              style={styles.memeInfoIcon}
            />
            <StyledText style={styles.memeInfoText} variant="c1-m">
              {item.swipes}
            </StyledText>
          </View>
        }
      >
        <View style={styles.memeInfoItem}>
          <FastImage
            source={require('@images/UGCFlow/Report.webp')}
            style={{
              height: 16,
              aspectRatio: 1,
              bottom: 5,
            }}
          />
        </View>
      </Show>
    </View>
  );
};

export default MemeItem;
