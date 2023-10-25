import { forwardRef, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  LayoutAnimation,
  Modal,
  PanResponder,
  View,
  StyleSheet,
} from 'react-native';
import { AnimatedModalRef, Props } from './types';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import styles from './styles';
const deviceHeight = Dimensions.get('screen').height;

const AnimatedModal = forwardRef<AnimatedModalRef, Props>(
  ({ uri, onClose, ...props }, ref) => {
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
    return (
      <Modal
        ref={ref}
        transparent
        visible
        {...props}
        onRequestClose={onAnimatedRequestClose}
      >
        {expanded ? (
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.black, opacity: 0.75 },
            ]}
          />
        ) : null}
        <View style={styles.wrapper} {...panResponder.panHandlers}>
          <Animated.View
            style={[
              expanded
                ? {
                    aspectRatio: 1,
                    width: '100%',
                    alignItems: 'center',
                  }
                : null,
              {
                overflow: 'hidden',
                transform: animtion.getTranslateTransform(),
              },
            ]}
          >
            <FastImage source={{ uri }} style={styles.image} />
          </Animated.View>
        </View>
      </Modal>
    );
  }
);

export default AnimatedModal;
