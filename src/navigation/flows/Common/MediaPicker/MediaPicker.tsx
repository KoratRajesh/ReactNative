import {
  BaseButton,
  BottomSheetProvider,
  CrossIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useAlbumMediaQuery, useRefreshOnScreenFocus } from '@hooks';
import { getMediaPermissionStatus } from '@utils';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import styles from './styles';
import { MediaBottomSheet } from './Components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type Props = {
  maxLimit: number;
};

const MediaPicker = ({ maxLimit }: Props) => {
  const [isPermissionAllowed, setIsPermissionAllowed] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<string>('Recents');
  const { data, fetchNextPage, isFetchingNextPage } = useAlbumMediaQuery({
    album: selectedAlbum,
  });

  const assetsPages = data?.pages.map((page) => page.assets);
  const assets = assetsPages?.flat(1);

  const getPermissionStatus = async () => {
    const status = await getMediaPermissionStatus();
    setIsPermissionAllowed(status);
  };

  const getAlbum = async () => {
    MediaLibrary.getAlbumsAsync().then((val) => {
      setSelectedAlbum(val[0].id);
    });
  };

  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };
  useRefreshOnScreenFocus(getPermissionStatus);

  useEffect(() => {
    getPermissionStatus();
    getAlbum();
  }, []);

  return (
    <BottomSheetProvider>
      <View style={[styles.wrapper, wrapperStyle]}>
        <Show
          when={isPermissionAllowed}
          fallback={
            <View>
              <StyledText>
                Allow schmooze to access your photos so you can choose which to
                put on your profile
              </StyledText>
              <BaseButton label="Allow access to photos" size="md" />
            </View>
          }
        >
          <>
            <View style={styles.header}>
              <TopNavIconButton
                colorScheme="white"
                size="md"
                icon={
                  <CrossIcon color={colors.fernGreen} size={dimensions[4]} />
                }
              />
              <StyledText
                variant="h3"
                style={{
                  color: colors.flashWhiteExtraLight,
                }}
              >
                Select Photos
              </StyledText>
            </View>
            <MediaBottomSheet
              data={assets ?? []}
              maxLimit={maxLimit}
              fetchMoreItems={() => {
                if (!isFetchingNextPage) {
                  fetchNextPage();
                }
              }}
            />
            {/* <AlbumPickerScreen/> */}
          </>
        </Show>
      </View>
    </BottomSheetProvider>
  );
};

export default MediaPicker;
