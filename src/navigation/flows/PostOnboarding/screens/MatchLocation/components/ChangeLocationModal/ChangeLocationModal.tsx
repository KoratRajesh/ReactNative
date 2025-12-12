import { SearchResponse } from '@api/v2/users/search/types';
import {
  IconButton,
  PlusIcon,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useGetNearbyRegion,
  useSerchMatchCitiesMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const ChangeLocationModal = ({ onClose }: Props) => {
  const {
    mutate: matchCitiesMutation,
    isLoading,
    isError,
    data,
  } = useSerchMatchCitiesMutation({});
  const { data: nearbyRegions } = useGetNearbyRegion({});
  const title = 'Hyderabad, AP';
  const ref = useRef<SearchBarRef>(null);

  const [searchTerm, setSearchTerm] = useState('');

  const matchCities = data?.matchCities;
  const hasSearchResults =
    !isLoading && !isError && (matchCities?.length ?? 0) > 0;
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;

  const onSaveHomeTown = (label: string) => {
    console.log(label);
    // onClose();
    // mutateAsync({ hometown: label });
    // if (label == '') {
    //   menuSheetRef.current?.dismiss();
    // }
  };

  const addMediaItemAndCloseMenu = (item: string) => {
    ref.current?.clear();
    Keyboard.dismiss();
    onSaveHomeTown(item);
  };
  useEffect(() => {
    setTimeout(() => {
      ref.current?.focus();
    }, 200);
  }, []);
  const onPress = (location: SearchResponse['matchCities'][number]) => {
    const payload = {
      match_city: location.label,
      match_location_lat: location.locationLat,
      match_location_lon: location.locationLat,
    };
    onClose(payload);
  };

  const renderItem = ({
    item,
  }: {
    item: SearchResponse['matchCities'][number];
    index: number;
  }) => {
    return (
      <Pressable
        style={styles.tile}
        onPress={() => {
          onPress(item);
        }}
      >
        <View style={styles.tileLabelWrapper}>
          <StyledText style={styles.tileLabel} variant="b1-m">
            {item.label}
          </StyledText>
        </View>
        <IconButton
          icon={<PlusIcon color={colors.common.white} size={dimensions[3]} />}
          size="sm"
        />
      </Pressable>
    );
  };
  const { data: hometown = '' } = useUserDetailsQuery({
    select: (data) => data.hometown,
  });
  const inTextChangeTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
  const onChangeText = useCallback(
    (text: string) => {
      setSearchTerm(text);
      if (inTextChangeTimeoutRef.current) {
        clearTimeout(inTextChangeTimeoutRef.current);
      }
      inTextChangeTimeoutRef.current = setTimeout(() => {
        if (text.length) {
          matchCitiesMutation(text);
        }
      }, 200);
    },
    [matchCitiesMutation]
  );
  return (
    <View>
      <SearchBar
        ref={ref}
        defaultValue={hometown}
        placeholder={title}
        onChangeText={onChangeText}
      />
      <Show
        when={isSearchResultsVisible}
        fallback={
          <View style={styles.emptyState}>
            <View style={styles.matchLocationWrap}>
              <FastImage
                resizeMode="contain"
                source={require('@images/common/match-location.webp')}
                style={styles.matchLocation}
              />
            </View>
          </View>
        }
      >
        <View style={styles.searchResults}>
          <FlatList
            ItemSeparatorComponent={() => <View style={styles.divider} />}
            contentContainerStyle={styles.searchMenuList}
            data={matchCities ?? []}
            keyboardShouldPersistTaps="handled"
            renderItem={renderItem}
          />
        </View>
      </Show>
    </View>
  );
};

export default ChangeLocationModal;
