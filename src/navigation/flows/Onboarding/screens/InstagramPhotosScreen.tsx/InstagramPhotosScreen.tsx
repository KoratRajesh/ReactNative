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

const InstagramPhotosScreen = ({ onClose }) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const [selected, setSelected] = useState<InstagramMediaItem[]>();
  const { data, fetchNextPage, isFetching } = useInstagramMediaQuery();
  const renderItem = ({ item }) => {
    const isSelected = selected?.filter((a) => {
      console.log(a);
    });
    console.log(isSelected);
    const onPressMedia = () => {
      setSelected([...item]);
      console.log('a');
    };

    return (
      <Pressable onPress={onPressMedia}>
        <FastImage
          source={{
            uri: item.media_url,
          }}
          style={{
            height: (Dimensions.get('screen').width - 12) / 3,
            margin: 2,
            width: (Dimensions.get('screen').width - 12) / 3,
          }}
        />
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
            icon={<CrossIcon color={colors.blueTypo} size={dimensions[4]} />}
            size="md"
            onPress={onClose}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: 12,
          }}
        >
          <FastImage
            source={require('@images/meme-swipe-screen/instagram.webp')}
            style={{
              height: dimensions[6],
              width: dimensions[6],
              gap: dimensions[3],
            }}
          />
          <StyledText>Select your photos from Instagram</StyledText>
        </View>
        <Show
          when={mediaList.length > 0}
          fallback={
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
          }
        >
          <FlatList
            bounces={false}
            data={mediaList}
            numColumns={3}
            renderItem={renderItem}
            style={{
              width: '100%',
              height: '100%',
            }}
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              console.log('fetching next');
            }}
            onScrollEndDrag={() => {
              if (!isFetching) fetchNextPage();
            }}
          />
        </Show>
        <View
          style={{
            height: 80,
            flexDirection: 'row',
          }}
        >
          <StyledText>1/2 selected</StyledText>
          <IconButton
            showShadow
            icon={<ArrowIcon />}
            // isDisabled={!!isDisabled}
            // isLoading={isLoading}
            size="lg"
            //onPress={onSubmit}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default InstagramPhotosScreen;
