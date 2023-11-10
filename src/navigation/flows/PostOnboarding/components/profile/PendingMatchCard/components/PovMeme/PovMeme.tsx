import {
  FullScreenIcon,
  IconButton,
  Show,
  StyledText,
  VideoContent,
} from '@components';
import { colors, dimensions } from '@foundation';
import { ResizeMode } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, Pressable, ViewStyle } from 'react-native';
import { View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import useVideoPlayQuery, {
  VideoPlayQueryData,
} from '@hooks/useVideoPlayQuery';
import { useModalDisclosure } from '@hooks';
import ImageListModal from '../../../ImageListModal';
import { AnalyticsManager, EventEnum } from '@managers';
import type { Props } from './types';
const PovMeme = ({
  item,
  index,
  povDetails,
  currentIndex,
  variant,
  matchID,
  onPressNext,
  onPressPrev,
}: Props) => {
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const extraBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  };
  const topBorderStyles = {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  };

  const isVideo = item.endsWith('.mp4');
  const queryClient = useQueryClient();
  const toggleMute = (isVideo: boolean) => {
    if (!isVideo) return;
    queryClient.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => {
        return { ...prev, isMuted: !prev.isMuted };
      }
    );
  };
  const showModal = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Expand X-Factor',
      properties: {
        otherUserId: matchID,
        index: index + 1,
        screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      },
    });
    openModal(index - 1);
  };

  return (
    <>
      <Pressable style={{ flex: 1 }} onPress={() => toggleMute(isVideo)}>
        <View style={styles.povContainer}>
          <Pressable style={styles.previousButton} onPress={onPressPrev} />
          <Pressable
            style={styles.nextButton}
            onPress={() => onPressNext(index)}
          />
          <View style={styles.fullScreenIcon}>
            <IconButton
              colorScheme="white"
              size="sm"
              icon={
                <FullScreenIcon color={colors.black} size={dimensions[4]} />
              }
              onPress={() => showModal(index)}
            />
          </View>
          <Image
            blurRadius={75}
            resizeMode="cover"
            source={{
              uri: povDetails[index - 1].replace('.mp4', '.webp'),
            }}
            style={[
              {
                ...StyleSheet.absoluteFillObject,
              },
              topBorderStyles,
            ]}
          />
          <Show
            when={isVideo}
            fallback={
              <FastImage
                resizeMode="contain"
                source={{ uri: povDetails[index - 1] }}
                style={styles.povMeme}
              />
            }
          >
            <VideoContent
              isLooping
              isMuted={isMuted}
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={currentIndex === index && !isModalOpen}
              source={{ uri: povDetails[index - 1] }}
              style={styles.povMeme}
            />
          </Show>
          <LinearGradient
            end={[0, 1]}
            locations={[0, 0.0727, 0.1197, 0.1627]}
            start={[0, 0]}
            colors={[
              'rgba(0, 0, 0, 0.40)',
              'rgba(0, 0, 0, 0.08)',
              'rgba(0, 0, 0, 0.02)',
              'rgba(0, 0, 0, 0.00)',
            ]}
            style={{
              ...StyleSheet.absoluteFillObject,
              borderRadius: 12,
            }}
          />
        </View>
        <LinearGradient
          colors={['#102E42', '#000000']}
          style={[
            styles.upperDodgeContainer,
            variant == 'blue' ? extraBorderStyles : null,
          ]}
        >
          <StyledText numberOfLines={2} style={styles.dodgeText} variant="b2-m">
            {`${isModalOpen} ${currentIndex} of ${index}`}
          </StyledText>
        </LinearGradient>
      </Pressable>
      <FastImage
        source={require('@images/common/PredictionTooltip.webp')}
        style={styles.predictionTooltip}
      />
      <ImageListModal
        imageList={povDetails.map((p) => p)}
        isVisible={isModalOpen}
        title={''}
        visibleTileIndex={initialVisibleIndex}
        onClose={closeModal}
      />
    </>
  );
};

export default PovMeme;
