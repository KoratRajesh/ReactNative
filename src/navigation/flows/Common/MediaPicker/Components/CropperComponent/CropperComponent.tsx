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
    freestyleCrop = false,
    initialCropArea,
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

  // Freestyle crop area state
  const minCropSize = 80;
  const defaultCropWidth = width * 0.8;
  const defaultCropHeight = height * 0.6;

  const cropArea = {
    x: useSharedValue(initialCropArea?.x ?? (width - defaultCropWidth) / 2),
    y: useSharedValue(initialCropArea?.y ?? (height - defaultCropHeight) / 2),
    width: useSharedValue(initialCropArea?.width ?? defaultCropWidth),
    height: useSharedValue(initialCropArea?.height ?? defaultCropHeight),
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
    let cropOffsetX = 0;
    let cropOffsetY = 0;

    if (freestyleCrop) {
      // Calculate crop dimensions based on crop area
      const cropAreaWidth = cropArea.width.value;
      const cropAreaHeight = cropArea.height.value;
      const cropAreaX = cropArea.x.value;
      const cropAreaY = cropArea.y.value;

      // Convert screen coordinates to image coordinates
      const scaleRatio = image.width / imageWidth;

      // Calculate the position relative to the image
      const relativeX = (cropAreaX - translation.x.value) / clampedScale;
      const relativeY = (cropAreaY - translation.y.value) / clampedScale;

      x2 = (cropAreaWidth / clampedScale) * scaleRatio;
      y2 = (cropAreaHeight / clampedScale) * scaleRatio;
      cropOffsetX = relativeX * scaleRatio;
      cropOffsetY = relativeY * scaleRatio;
    } else {
      // Original fixed aspect ratio crop logic
      if (image.width / width < image.height / height) {
        x2 = image.width / clampedScale;
        y2 = x2 * viewRatio;
      } else {
        y2 = image.height / clampedScale;
        x2 = y2 / viewRatio;
      }
      offsetX -= scaleWidth;
      offsetY -= scaleHeight;
      cropOffsetX = (-offsetX / width) * x2 * clampedScale; // px
      cropOffsetY = (-offsetY / height) * y2 * clampedScale; // px
    }

    if (image.uri === '') return;
    const result = await manipulateAsync(image.uri, [
      {
        crop: {
          height: Math.max(1, Math.round(y2)),
          width: Math.max(1, Math.round(x2)),
          originX: Math.max(0, Math.round(cropOffsetX)),
          originY: Math.max(0, Math.round(cropOffsetY)),
        },
      },
    ]);

    const res = {
      originalUri: image.uri,
      croppedUri: result.uri,
      translateX: 0,
      translateY: 0,
      scale: 1,
      ...(freestyleCrop && {
        cropArea: {
          x: cropArea.x.value,
          y: cropArea.y.value,
          width: cropArea.width.value,
          height: cropArea.height.value,
        },
      }),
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

  // Freestyle crop area gesture handlers
  const cropPanGestureHandler = useAnimatedGestureHandler({
    onStart: (_, ctx) => {
      ctx.startX = cropArea.x.value;
      ctx.startY = cropArea.y.value;
    },
    onActive: (event, ctx) => {
      const newX = ctx.startX + event.translationX;
      const newY = ctx.startY + event.translationY;

      // Clamp to view bounds
      cropArea.x.value = Math.max(
        0,
        Math.min(newX, width - cropArea.width.value)
      );
      cropArea.y.value = Math.max(
        0,
        Math.min(newY, height - cropArea.height.value)
      );
    },
    onEnd: () => {
      runOnJS(onEnd)();
    },
  });

  const createResizeHandler = (
    corner: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight'
  ) => {
    //eslint-disable-next-line react-hooks/rules-of-hooks
    return useAnimatedGestureHandler({
      onStart: (_, ctx) => {
        ctx.startX = cropArea.x.value;
        ctx.startY = cropArea.y.value;
        ctx.startWidth = cropArea.width.value;
        ctx.startHeight = cropArea.height.value;
      },
      onActive: (event, ctx) => {
        const deltaX = event.translationX;
        const deltaY = event.translationY;

        let newX = ctx.startX;
        let newY = ctx.startY;
        let newWidth = ctx.startWidth;
        let newHeight = ctx.startHeight;

        if (corner === 'topLeft') {
          newX = Math.max(
            0,
            Math.min(
              ctx.startX + deltaX,
              ctx.startX + ctx.startWidth - minCropSize
            )
          );
          newY = Math.max(
            0,
            Math.min(
              ctx.startY + deltaY,
              ctx.startY + ctx.startHeight - minCropSize
            )
          );
          newWidth = ctx.startWidth - (newX - ctx.startX);
          newHeight = ctx.startHeight - (newY - ctx.startY);
        } else if (corner === 'topRight') {
          newY = Math.max(
            0,
            Math.min(
              ctx.startY + deltaY,
              ctx.startY + ctx.startHeight - minCropSize
            )
          );
          newWidth = Math.max(
            minCropSize,
            Math.min(ctx.startWidth + deltaX, width - ctx.startX)
          );
          newHeight = ctx.startHeight - (newY - ctx.startY);
        } else if (corner === 'bottomLeft') {
          newX = Math.max(
            0,
            Math.min(
              ctx.startX + deltaX,
              ctx.startX + ctx.startWidth - minCropSize
            )
          );
          newWidth = ctx.startWidth - (newX - ctx.startX);
          newHeight = Math.max(
            minCropSize,
            Math.min(ctx.startHeight + deltaY, height - ctx.startY)
          );
        } else if (corner === 'bottomRight') {
          newWidth = Math.max(
            minCropSize,
            Math.min(ctx.startWidth + deltaX, width - ctx.startX)
          );
          newHeight = Math.max(
            minCropSize,
            Math.min(ctx.startHeight + deltaY, height - ctx.startY)
          );
        }

        cropArea.x.value = newX;
        cropArea.y.value = newY;
        cropArea.width.value = newWidth;
        cropArea.height.value = newHeight;
      },
      onEnd: () => {
        runOnJS(onEnd)();
      },
    });
  };

  const topLeftResizeHandler = createResizeHandler('topLeft');
  const topRightResizeHandler = createResizeHandler('topRight');
  const bottomLeftResizeHandler = createResizeHandler('bottomLeft');
  const bottomRightResizeHandler = createResizeHandler('bottomRight');

  const cropAreaStyle = useAnimatedStyle(() => {
    return {
      left: cropArea.x.value,
      top: cropArea.y.value,
      width: cropArea.width.value,
      height: cropArea.height.value,
    };
  });

  const overlayTopStyle = useAnimatedStyle(() => ({
    height: cropArea.y.value,
  }));

  const overlayBottomStyle = useAnimatedStyle(() => ({
    top: cropArea.y.value + cropArea.height.value,
    height: height - (cropArea.y.value + cropArea.height.value),
  }));

  const overlayLeftStyle = useAnimatedStyle(() => ({
    top: cropArea.y.value,
    width: cropArea.x.value,
    height: cropArea.height.value,
  }));

  const overlayRightStyle = useAnimatedStyle(() => ({
    left: cropArea.x.value + cropArea.width.value,
    top: cropArea.y.value,
    width: width - (cropArea.x.value + cropArea.width.value),
    height: cropArea.height.value,
  }));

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
        {!freestyleCrop && grid && height && gridVerticalNum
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
        {!freestyleCrop && grid && height && gridHorizontalNum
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
      {!!freestyleCrop && (
        <>
          {/* Dark overlays */}
          <Animated.View
            pointerEvents="none"
            style={[styles.overlay, overlayTopStyle, { width }]}
          />
          <Animated.View
            pointerEvents="none"
            style={[styles.overlay, overlayBottomStyle, { width }]}
          />
          <Animated.View
            pointerEvents="none"
            style={[styles.overlay, overlayLeftStyle]}
          />
          <Animated.View
            pointerEvents="none"
            style={[styles.overlay, overlayRightStyle]}
          />

          {/* Crop area with border */}
          <PanGestureHandler onGestureEvent={cropPanGestureHandler}>
            <Animated.View style={[styles.cropArea, cropAreaStyle]}>
              <View style={styles.cropBorder} />

              {/* Grid lines inside crop area */}
              {grid ? <>
                  <View
                    style={[
                      styles.cropGridLine,
                      styles.cropGridVertical,
                      { left: '33.33%' },
                    ]}
                  />
                  <View
                    style={[
                      styles.cropGridLine,
                      styles.cropGridVertical,
                      { left: '66.66%' },
                    ]}
                  />
                  <View
                    style={[
                      styles.cropGridLine,
                      styles.cropGridHorizontal,
                      { top: '33.33%' },
                    ]}
                  />
                  <View
                    style={[
                      styles.cropGridLine,
                      styles.cropGridHorizontal,
                      { top: '66.66%' },
                    ]}
                  />
                </> : null}

              {/* Resize handles */}
              <PanGestureHandler onGestureEvent={topLeftResizeHandler}>
                <Animated.View style={[styles.resizeHandle, styles.topLeft]}>
                  <View style={styles.resizeHandleInner} />
                </Animated.View>
              </PanGestureHandler>

              <PanGestureHandler onGestureEvent={topRightResizeHandler}>
                <Animated.View style={[styles.resizeHandle, styles.topRight]}>
                  <View style={styles.resizeHandleInner} />
                </Animated.View>
              </PanGestureHandler>

              <PanGestureHandler onGestureEvent={bottomLeftResizeHandler}>
                <Animated.View style={[styles.resizeHandle, styles.bottomLeft]}>
                  <View style={styles.resizeHandleInner} />
                </Animated.View>
              </PanGestureHandler>

              <PanGestureHandler onGestureEvent={bottomRightResizeHandler}>
                <Animated.View
                  style={[styles.resizeHandle, styles.bottomRight]}
                >
                  <View style={styles.resizeHandleInner} />
                </Animated.View>
              </PanGestureHandler>
            </Animated.View>
          </PanGestureHandler>
        </>
      )}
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
const HANDLE_SIZE = 30;
const HANDLE_INNER_SIZE = 4;

const styles = StyleSheet.create({
  bottomLeft: {
    bottom: -HANDLE_SIZE / 2,
    left: -HANDLE_SIZE / 2,
  },
  bottomRight: {
    bottom: -HANDLE_SIZE / 2,
    right: -HANDLE_SIZE / 2,
  },
  container: {
    backgroundColor: CROPPER_BACKGROUND_COLOR,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cropArea: {
    borderColor: colors.common.white,
    borderWidth: 2,
    position: 'absolute',
  },
  cropBorder: {
    borderColor: colors.common.black + convertBase100ToHex(30),
    borderWidth: 1,
    bottom: -2,
    left: -2,
    position: 'absolute',
    right: -2,
    top: -2,
  },
  cropGridHorizontal: {
    height: 1,
    width: '100%',
  },
  cropGridLine: {
    backgroundColor: colors.common.white + convertBase100ToHex(40),
    position: 'absolute',
  },
  cropGridVertical: {
    height: '100%',
    width: 1,
  },
  gridHorz: {
    position: 'absolute',
    width: 0.6,
  },
  gridVert: {
    height: 0.6,
    position: 'absolute',
  },
  overlay: {
    //eslint-disable-next-line react-native/no-color-literals
    backgroundColor: colors.blackTransparent,
    position: 'absolute',
  },
  resizeHandle: {
    alignItems: 'center',
    height: HANDLE_SIZE,
    justifyContent: 'center',
    position: 'absolute',
    width: HANDLE_SIZE,
  },
  resizeHandleInner: {
    backgroundColor: colors.common.white,
    borderRadius: HANDLE_INNER_SIZE / 2,
    elevation: 3,
    height: HANDLE_INNER_SIZE,
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    width: HANDLE_INNER_SIZE,
  },
  topLeft: {
    left: -HANDLE_SIZE / 2,
    top: -HANDLE_SIZE / 2,
  },
  topRight: {
    right: -HANDLE_SIZE / 2,
    top: -HANDLE_SIZE / 2,
  },
});
