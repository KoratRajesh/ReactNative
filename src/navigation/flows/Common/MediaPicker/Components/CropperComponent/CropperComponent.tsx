import Animated, {
  runOnJS,
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Dimensions, Platform, StyleSheet, View } from 'react-native';
import {
  PanGestureHandler,
  PinchGestureHandler,
} from 'react-native-gesture-handler';

import { Props } from './types';
import ViewShot from 'react-native-view-shot';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { manipulateAsync } from 'expo-image-manipulator';
import { useEffect } from 'react';
import { diffExif, embedExif, logExif, readExif } from '@utils/media/exifUtils';

const InstagramLikeImageCropper = (props: Props) => {
  const {
    image,
    height = 1,
    onCropped,
    width = 1,
    grid,
    gridColor,
    gridHorizontalNum,
    gridVerticalNum,
    maxScale,
    initialX,
    initialY,
    translationXRef,
    translationYRef,
    scaleRef,
    initialScale,
    viewShotRef,
  } = props;
  const imageRatio = image.height / image.width;
  const viewRatio = height / width;
  const imageWidth = imageRatio > viewRatio ? width : height / imageRatio;
  const imageHeight = imageRatio > viewRatio ? width * imageRatio : height;
  const translation = {
    x: useSharedValue(imageRatio > viewRatio ? 0 : (width - imageWidth) / 2),
    y: useSharedValue(imageRatio > viewRatio ? (height - imageHeight) / 2 : 0),
    scale: useSharedValue(initialScale ?? 1),
    opacity: useSharedValue(1),
  };
  useEffect(() => {
    translation.opacity.value = 0;
    const _imageRatio = image.height / image.width;
    const _viewRatio = height / width;
    const _imageWidth = _imageRatio > _viewRatio ? width : height / _imageRatio;
    const _imageHeight =
      _imageRatio > _viewRatio ? width * _imageRatio : height;
    translation.x.value =
      _imageRatio > _viewRatio ? 0 : (width - _imageWidth) / 2;
    translation.y.value =
      _imageRatio > _viewRatio ? (height - _imageHeight) / 2 : 0;
    translation.scale.value = 1;
    const timeout = setTimeout(() => {
      translation.opacity.value = withTiming(1, { duration: 0 });
    }, 200);

    translation.scale.value = initialScale ?? 1;

    translation.y.value = initialY ?? 0;

    translation.x.value = initialX ?? 0;

    onEnd();
    return () => {
      clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image.uri]);

  const onEnd = async () => {
    if (!width) {
      return;
    }
    if (!height) {
      return;
    }
    if (!maxScale) {
      return;
    }
    const clampedScale =
      translation.scale.value > maxScale
        ? maxScale
        : translation.scale.value < 1
        ? 1
        : translation.scale.value;
    const scaleWidth = (width * clampedScale - width) / (2 * clampedScale);
    const scaleHeight = (height * clampedScale - height) / (2 * clampedScale);
    let offsetX = translation.x.value; // dp
    let offsetY = translation.y.value; // dp
    if (translation.x.value < -(imageWidth - width + scaleWidth)) {
      translation.x.value = withSpring(-(imageWidth - width + scaleWidth));
      offsetX = -(imageWidth - width + scaleWidth);
    }
    if (translation.x.value > scaleWidth) {
      translation.x.value = withSpring(scaleWidth);
      offsetX = scaleWidth;
    }
    if (translation.y.value < -(imageHeight - height + scaleHeight)) {
      translation.y.value = withSpring(-(imageHeight - height + scaleHeight));
      offsetY = -(imageHeight - height + scaleHeight);
    }
    if (translation.y.value > scaleHeight) {
      translation.y.value = withSpring(scaleHeight);
      offsetY = scaleHeight;
    }
    if (translation.scale.value > maxScale) {
      translation.scale.value = withSpring(maxScale);
    }
    if (translation.scale.value < 1) {
      translation.scale.value = withSpring(1);
    }
    let x2 = 0; // px
    let y2 = 0; // px
    if (image.width / width < image.height / height) {
      x2 = image.width / clampedScale;
      y2 = x2 * viewRatio;
    } else {
      y2 = image.height / clampedScale;
      x2 = y2 / viewRatio;
    }
    offsetX -= scaleWidth;
    offsetY -= scaleHeight;
    offsetX = (-offsetX / width) * x2 * clampedScale; // px
    offsetY = (-offsetY / height) * y2 * clampedScale; // px
    if (image.uri === '') return;
    try {
      const exifBytes = await readExif(image.uri);
      logExif('CropperComponent — before crop', exifBytes);
      const result = await manipulateAsync(image.uri, [
        {
          crop: {
            height: y2,
            width: x2,
            originX: offsetX,
            originY: offsetY,
          },
        },
      ]);
      if (exifBytes) {
        await embedExif(result.uri, exifBytes);
        const exifAfter = await readExif(result.uri);
        logExif('CropperComponent — after crop + re-embed', exifAfter);
        diffExif(
          'CropperComponent — before vs after crop',
          exifBytes,
          exifAfter
        );
      } else {
        logExif('CropperComponent — after crop (no EXIF to re-embed)', null);
      }
      // const url = await ImageEditor.cropImage(image.uri, {
      //   size: {
      //     width: x2,
      //     height: y2,
      //   },
      //   offset: {
      //     x: offsetX,
      //     y: offsetY,
      //   },
      // });

      // const croppedUri = await viewShotRef.current?.capture();
      const res = {
        originalUri: image.uri,
        croppedUri: result.uri,
        translateX: 0,
        translateY: 0,
        scale: 1,
      };
      if (translationXRef) {
        translationXRef.current = translation.x.value;
        res['translateX'] = translation.x.value;
      }
      if (translationYRef) {
        translationYRef.current = translation.y.value;
        res['translateY'] = translation.y.value;
      }
      if (scaleRef) {
        scaleRef.current = translation.scale.value;
        res['scale'] = translation.scale.value;
      }
      onCropped && onCropped(res);
    } catch (error) {
      console.error('Error cropping image:', error);
    }
  };

  const panGestureHandler = useAnimatedGestureHandler({
    onStart: (_, ctx) => {
      ctx.startX = translation.x.value;
      ctx.startY = translation.y.value;
    },
    onActive: (event, ctx) => {
      translation.x.value = ctx.startX + event.translationX;
      translation.y.value = ctx.startY + event.translationY;
    },
    onEnd: () => {
      runOnJS(onEnd)();
    },
  });
  const pinchGestureHandler = useAnimatedGestureHandler({
    onStart: (_, ctx) => {
      ctx.startScale = translation.scale.value;
      ctx.startX = translation.x.value;
      ctx.startY = translation.y.value;
    },
    onActive: (event, ctx) => {
      translation.scale.value = ctx.startScale * event.scale;
    },
    onEnd: () => {
      runOnJS(onEnd)();
    },
  });
  const panStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translation.x.value },
        { translateY: translation.y.value },
      ],
    };
  });
  const pinchStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: translation.scale.value }],
      opacity: translation.opacity.value,
    };
  });

  return (
    <View style={[styles.container, { width, height }]}>
      <ViewShot ref={viewShotRef}>
        <PinchGestureHandler
          maxPointers={2}
          minPointers={2}
          onGestureEvent={pinchGestureHandler}
        >
          <Animated.View style={[{ height, width }, pinchStyle]}>
            <Animated.View style={{ width, height }}>
              <PanGestureHandler
                maxPointers={1}
                minPointers={1}
                onGestureEvent={panGestureHandler}
              >
                <Animated.View style={{ height, width }}>
                  <Animated.View
                    style={[
                      { width: imageWidth, height: imageHeight },
                      panStyle,
                    ]}
                  >
                    <Animated.Image
                      source={{ uri: image.uri }}
                      style={{ width: imageWidth, height: imageHeight }}
                    />
                  </Animated.View>
                </Animated.View>
              </PanGestureHandler>
            </Animated.View>
          </Animated.View>
        </PinchGestureHandler>
      </ViewShot>
      <>
        {grid && height && gridVerticalNum
          ? Array(gridVerticalNum)
              .fill(0)
              .map((v, i) => (
                <View
                  key={i}
                  pointerEvents="none"
                  style={[
                    styles.gridVert,
                    {
                      shadowColor:
                        colors.common.black +
                        convertBase100ToHex(Platform.OS === 'ios' ? 30 : 100),
                      shadowOpacity: 1,
                      shadowRadius: 2,
                      elevation: 2,
                      shadowOffset: {
                        height: 1,
                        width: 0,
                      },
                      width,
                      backgroundColor: gridColor,
                      top: (height / (gridVerticalNum + 1)) * (i + 1),
                    },
                  ]}
                />
              ))
          : null}
        {grid && height && gridHorizontalNum
          ? Array(gridHorizontalNum)
              .fill(0)
              .map((v, i) => (
                <View
                  key={i}
                  pointerEvents="none"
                  style={[
                    styles.gridHorz,
                    {
                      shadowColor:
                        colors.common.black +
                        convertBase100ToHex(Platform.OS === 'ios' ? 30 : 100),
                      shadowOpacity: 1,
                      shadowRadius: 2,
                      elevation: 2,
                      shadowOffset: {
                        height: 0,
                        width: 1,
                      },
                      height,
                      backgroundColor: gridColor,
                      left: (width / (gridHorizontalNum + 1)) * (i + 1),
                    },
                  ]}
                />
              ))
          : null}
      </>
    </View>
  );
};
InstagramLikeImageCropper.defaultProps = {
  width: Dimensions.get('window').width,
  height: Dimensions.get('window').width,
  grid: true,
  gridVerticalNum: 2,
  gridHorizontalNum: 2,
  gridColor: '#303131',
  maxScale: 1000,
};
export default InstagramLikeImageCropper;

const CROPPER_BACKGROUND_COLOR = '#0f1111';

const styles = StyleSheet.create({
  container: {
    backgroundColor: CROPPER_BACKGROUND_COLOR,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gridHorz: {
    position: 'absolute',
    width: 0.6,
  },
  gridVert: {
    height: 0.6,
    position: 'absolute',
  },
});
