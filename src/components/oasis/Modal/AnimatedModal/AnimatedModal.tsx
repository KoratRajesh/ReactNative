import { forwardRef, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  LayoutAnimation,
  Modal,
  PanResponder,
  View,
  Pressable,
  Image,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import Show from '../../Show';

import { AnimatedModalRef, Props } from './types';
import styles from './styles';
import StyledText from '@components/oasis/StyledText';
const deviceHeight = Dimensions.get('screen').height;

const AnimatedModal = forwardRef<AnimatedModalRef, Props>(
  (
    { uri, onClose, showBlur = true, imageRatio = 1, caption, ...props },
    ref
  ) => {
    const animtion = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
      setTimeout(() => {
        // LayoutAnimation.easeInEaseOut();
        setExpanded(true);
      }, 10);
    }, []);

    const reset = (closeModal?: boolean, down?: boolean) => {
      Animated.spring(animtion, {
        toValue: { x: 0, y: closeModal ? deviceHeight * (down ? 1 : -1) : 0 },
        bounciness: 0,
        useNativeDriver: true,
      }).start();
      if (closeModal && onClose) {
        setTimeout(() => {
          onClose();
        }, 100);
      }
    };

    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: Animated.event([null, { dy: animtion.y }], {
          useNativeDriver: false,
        }),
        onPanResponderRelease: (_, gestureState) => {
          if (Math.abs(gestureState.vy) > 0.9) {
            reset(true, gestureState.vy > 0);
          } else {
            reset();
          }
        },
        onPanResponderTerminate: () => {
          reset();
        },
      })
    ).current;

    const onAnimatedRequestClose = () => {
      LayoutAnimation.configureNext(
        LayoutAnimation.create(
          150,
          LayoutAnimation.Types.easeInEaseOut,
          LayoutAnimation.Properties.opacity
        ),
        () => {
          if (onClose) {
            onClose();
          }
        }
      );
      if (onClose) {
        onClose();
      }
    };
    const hasCaption = (caption ?? '').length > 0;
    return (
      <Modal
        ref={ref}
        transparent
        visible
        {...props}
        statusBarTranslucent
        onRequestClose={onAnimatedRequestClose}
      >
        <View style={styles.wrapper} {...panResponder.panHandlers}>
          {expanded ? (
            <Pressable
              style={styles.backgroundWrapper}
              onPress={() => reset(true, true)}
            />
          ) : null}
          <Animated.View
            style={[
              expanded
                ? {
                    aspectRatio: imageRatio,
                    width: '100%',
                    alignItems: 'center',
                    paddingHorizontal: 20,
                  }
                : null,
              {
                overflow: 'hidden',
                transform: animtion.getTranslateTransform(),
              },
            ]}
          >
            <Show when={hasCaption}>
              <View style={styles.captionView}>
                <StyledText style={styles.captionText} variant="b2-m">
                  {caption ?? ''}
                </StyledText>
              </View>
            </Show>
            <Show when={showBlur}>
              <Image
                blurRadius={75}
                resizeMode="cover"
                source={{ uri }}
                style={[
                  styles.image,
                  { position: 'absolute', aspectRatio: imageRatio },
                ]}
              />
            </Show>
            <FastImage
              resizeMode="contain"
              source={{ uri }}
              style={[
                styles.image,
                {
                  aspectRatio: imageRatio,
                  marginTop: hasCaption ? -28 : 0,
                  borderRadius: 20,
                },
              ]}
            />
          </Animated.View>
        </View>
      </Modal>
    );
  }
);

export default AnimatedModal;
