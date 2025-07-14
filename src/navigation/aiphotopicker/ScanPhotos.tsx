import {
  BackWithShaftIcon,
  OutlinedText,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { ProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { useNavigation, useRoute } from '@react-navigation/native';
import AnimatedLottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AiPhotoPickerModule from '../../../modules/ai-photo-picker/src/AiPhotoPickerModule';

type RouteParams = {
  referenceImage: string;
};

interface ProgressEventData {
  status?: string;
  totalImages?: number;
  totalProcessed?: number;
  progressPercent?: number;
  successfulProcessed?: number;
  failedProcessed?: number;
  remainingImages?: number;
  elapsedTimeMs?: number;
  estimatedTimeRemainingMs?: number;
  error?: string;
  message?: string;
}

interface ModuleWithEvents {
  addListener?: (
    eventName: string,
    listener: (data: ProgressEventData) => void
  ) => { remove?: () => void };
  getPhotos: (referenceImage: string) => Promise<string[]>;
}

const ScanPhotos = () => {
  const [viewType, setViewType] = useState<'first' | 'final' | 'match'>(
    'first'
  );
  const progressValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressValue, {
      toValue: 100,
      duration: 5000,
      useNativeDriver: false, // Width animations need layout thread
    }).start(() => {
      //TODO get check if we got the first chunk
      setViewType('final');
    });
  }, [progressValue]);

  const { top } = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { referenceImage = '' } = route.params as RouteParams;

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  useEffect(() => {
    const subscriptions: Array<{ remove?: () => void }> = [];

    try {
      const moduleWithEvents = AiPhotoPickerModule as ModuleWithEvents;

      if (moduleWithEvents.addListener) {
        const startedSub = moduleWithEvents.addListener(
          'FaceComparisonStarted',
          (data: ProgressEventData) => {
            console.log('>>Face comparison started:', data);
          }
        );

        const progressSub = moduleWithEvents.addListener(
          'FaceComparisonProgress',
          (data: ProgressEventData) => {
            console.log('>>Progress:', data);
          }
        );

        const errorSub = moduleWithEvents.addListener(
          'FaceComparisonError',
          (data: ProgressEventData) => {
            console.error('Face comparison error:', data.error);
          }
        );

        subscriptions.push(startedSub, progressSub, errorSub);
      }
    } catch (error) {
      console.log('Event listeners not available:', error);
    }

    return () => {
      // Clean up subscriptions
      subscriptions.forEach((sub) => {
        try {
          sub?.remove?.();
        } catch (e) {
          console.log('Error removing subscription:', e);
        }
      });
    };
  }, [progressValue]);

  useEffect(() => {
    const getPhotos = async () => {
      try {
        const res = await AiPhotoPickerModule.getPhotos(referenceImage);
        console.log('>>AiPhotoPickerModule', res);
      } catch (error) {
        console.error(error);
      }
    };
    getPhotos();
  }, [referenceImage]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
        paddingTop: top,
        borderWidth: 1,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginLeft: dimensions[2],
          }}
        >
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            onPress={handleBackPress}
          />
          <OutlinedText variant="h1">
            {viewType === 'first' ? 'Finding your photos' : 'Select photo'}
          </OutlinedText>
        </View>
        <View
          style={{
            width: dimensions[17],
            height: dimensions[17],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ProgressRing
            completePercent={100}
            style={{
              width: dimensions[8],
              height: dimensions[8],
              position: 'absolute',
              transform: [{ rotate: '260deg' }],
            }}
          />
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
              color: colors.primary.yaleBlue,
            }}
          >
            3/3
          </StyledText>
        </View>
      </View>
      {viewType === 'first' ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <StyledText style={{ textAlign: 'center' }} variant="b-ultra">
            Hold on while we search through your recent photos
          </StyledText>
          <View style={{ height: dimensions[10] }} />
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
            }}
          >
            <Image
              source={{
                uri: referenceImage.startsWith('file://')
                  ? referenceImage
                  : 'file://' + referenceImage,
              }}
              style={{
                width: 157.5,
                height: 157.5,
                borderRadius: borderRadii.sm,
                borderWidth: 1,
                borderColor: colors.divider.dividerBlueDiv,
              }}
            />
            <Image
              resizeMode="cover"
              source={require('@assets/images/aiphotopicker/relation.webp')}
              style={{ height: 140, width: 19 }}
            />
            <View
              style={{
                width: 157.5,
                height: 157.5,
                borderRadius: borderRadii.sm,
                borderWidth: 1,
                borderColor: colors.divider.dividerBlueDiv,
                overflow: 'hidden',
              }}
            >
              <AnimatedLottieView
                autoPlay
                loop
                style={{ width: '100%', height: '100%' }}
                source={{
                  uri: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/lotties/photo-loader-square.json',
                }}
              />
            </View>
          </View>
          <View
            style={{
              marginHorizontal: dimensions[4],
              height: 6,
              width: '85%',
              borderRadius: borderRadii.md,
              backgroundColor: colors.divider.dividerBlueDiv,
              marginTop: dimensions[10],
            }}
          >
            <Animated.View
              style={{
                height: '100%',
                borderRadius: borderRadii.md,
                backgroundColor: colors.primary.yaleBlue,
                width: progressValue.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              }}
            />
          </View>
          <View
            style={{
              left: dimensions[4],
              right: dimensions[4],
              alignItems: 'center',
              backgroundColor: colors.background.white,
              borderRadius: borderRadii.sm,
              flexDirection: 'row',
              position: 'absolute',
              padding: dimensions[4],
              bottom: dimensions[10],
            }}
          >
            <Image
              source={require('@assets/images/aiphotopicker/Lock.png')}
              style={{ width: dimensions[4], height: dimensions[4] }}
            />
            <View style={{ width: dimensions[2] }} />
            <StyledText
              style={{ color: colors.typography.onyx, flex: 1, flexShrink: 1 }}
              variant="b2-m"
            >
              We only store photos you choose to post. We never collect photos
              from your device.
            </StyledText>
          </View>
        </View>
      ) : (
        <GridComponent />
      )}
    </View>
  );
};

export default React.memo(ScanPhotos);

const GridComponent = React.memo(() => {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <StyledText>TODO: will implement this later</StyledText>
    </View>
  );
});
