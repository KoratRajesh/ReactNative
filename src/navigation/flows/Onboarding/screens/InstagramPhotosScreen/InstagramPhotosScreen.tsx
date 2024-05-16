import {
  ArrowIcon,
  CrossIcon,
  IconButton,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useInstagramMediaQuery } from '@hooks';
import { InstagramMediaItem } from '@hooks/userDetails/useInstagramMediaQuery';

import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useState } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import styles from './styles';
import { Props } from './types';

const InstagramPhotosScreen = ({
  onClose,

  maxLimit,
  onPressSelect,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const [selected, setSelected] = useState<InstagramMediaItem[]>([]);
  const { data, fetchNextPage, isFetching, hasNextPage } =
    useInstagramMediaQuery();
  const renderItem = ({ item }: { item: InstagramMediaItem }) => {
    const isSelected =
      selected?.filter((a) => {
        return a.id === item.id;
      }).length > 0;
    const onPressMedia = () => {
      if (isSelected) {
        const filteredList = selected?.filter((a) => a.id !== item.id);
        setSelected(filteredList);
      } else {
        if (selected.length < maxLimit)
          setSelected((prev) => {
            return [...prev, item];
          });
      }
    };
    const selectedIndex = selected.findIndex((a) => a.id === item.id);

    return (
      <Pressable onPress={onPressMedia}>
        <FastImage
          style={styles.image}
          source={{
            uri: item.media_url,
          }}
        />

        <Show when={selectedIndex != -1}>
          <View style={styles.selectedGradient} />
        </Show>
        <Show when={selectedIndex != -1}>
          <View style={styles.selectedIcon}>
            <StyledText style={styles.indexIcon}>
              {selectedIndex + 1}
            </StyledText>
          </View>
        </Show>
      </Pressable>
    );
  };

  const [mediaList, setMediaList] = useState<InstagramMediaItem[]>([]);

  useEffect(() => {
    const list = data?.pages.flat(1) ?? [];
    setMediaList([]);
    list.forEach((page) => {
      const pageList = page.data.filter(
        (item) =>
          item.media_type === 'IMAGE' || item.media_type === 'CAROUSEL_ALBUM'
      );

      setMediaList((prev) => {
        return [...prev, ...pageList];
      });
    });
  }, [data?.pages]);

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <CrossIcon
                color={colors._newColors.primary.yaleBlue}
                size={dimensions[4]}
              />
            }
            onPress={() => {
              onClose();
            }}
          />
          <StyledText variant="h2">Add photos</StyledText>
        </View>
        <View style={styles.topHeading}>
          <FastImage
            source={require('@images/Onboarding/Instagram-square.webp')}
            style={{
              height: dimensions[6],
              width: dimensions[6],
              gap: dimensions[3],
            }}
          />
          <StyledText
            style={{
              color: colors._newColors.typography.onyx,
            }}
          >
            Select your photos from Instagram
          </StyledText>
        </View>
        <Show
          when={mediaList.length > 0}
          fallback={
            <View
              style={{
                height: '100%',
                width: '100%',
                justifyContent: 'center',

                position: 'absolute',
              }}
            >
              <AnimatedLottieView
                autoPlay
                loop
                source={require('@lottie/common/loader.json')}
                style={{
                  height: 80,
                  width: 80,
                  alignSelf: 'center',
                }}
              />
            </View>
          }
        >
          <FlatList
            data={mediaList}
            numColumns={3}
            renderItem={renderItem}
            style={{
              width: '100%',
              height: '100%',

              marginBottom: selected?.length ?? 0 > 0 ? 80 : 0,
            }}
            onEndReachedThreshold={0.8}
            onEndReached={() => {
              if (!isFetching && hasNextPage) {
                fetchNextPage();
              }
            }}
          />
        </Show>
        <Show when={(selected?.length ?? 0) > 0}>
          <View style={styles.confirmWrapper}>
            <StyledText
              style={{
                position: 'absolute',
                left: Dimensions.get('screen').width / 2 - 44,
                top: 16,
              }}
            >
              {selected?.length}/{maxLimit} selected
            </StyledText>
            <View
              style={{
                position: 'absolute',
                top: 8,
                right: 16,
              }}
            >
              <IconButton
                showShadow
                icon={<ArrowIcon />}
                size="lg"
                onPress={() => {
                  onPressSelect(selected);
                }}
              />
            </View>
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default InstagramPhotosScreen;
