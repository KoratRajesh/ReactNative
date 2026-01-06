import { SearchResponse } from '@api/v2/users/search/types';
import {
  IconButton,
  PlusIcon,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
  TickIcon,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useGetNearbyRegion,
  useSerchMatchCitiesMutation,
  useUserDetailsQuery,
} from '@hooks';
import { EventEnum } from '@managers';
import { useLogMatchLocationEvent } from '@utils/analytics/logMatchLocationEvent';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, FlatList, Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const ChangeLocationModal = ({ onClose }: Props) => {
  const logMatchLocationEvent = useLogMatchLocationEvent();
  const {
    mutate: matchCitiesMutation,
    isLoading,
    isError,
    data,
  } = useSerchMatchCitiesMutation({});
  const { data: nearbyRegions } = useGetNearbyRegion({});
  const { data: user } = useUserDetailsQuery({});
  const title = user?.matchCity || '';
  const ref = useRef<SearchBarRef>(null);

  const [searchTerm, setSearchTerm] = useState('');

  const matchCities = data?.matchCities;
  const hasSearchResults =
    !isLoading && !isError && (matchCities?.length ?? 0) > 0;
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;

  useEffect(() => {
    setTimeout(() => {
      ref.current?.focus();
    }, 200);
  }, []);
  const onPress = useCallback(
    (location: SearchResponse['matchCities'][number]) => {
      const payload = {
        match_city: location.label,
        match_location_lat: location.locationLat,
        match_location_lon: location.locationLon,
      };
      onClose(payload);
    },
    [onClose]
  );
  const renderItem = useCallback(
    ({
      item,
    }: {
      item: SearchResponse['matchCities'][number];
      index: number;
    }) => {
      if (title === item.label) {
        return (
          <Pressable
            style={styles.tileDisabled}
            onPress={() => {
              logMatchLocationEvent(
                EventEnum.ChangeMatchLocationBS,
                'Select CTA',
                {
                  options: matchCities?.map((_city) => _city?.label),
                  selected_option: item?.label,
                  serch_query: searchTerm,
                }
              );
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            }}
          >
            {' '}
            <View style={styles.tileLabelWrapper}>
              <StyledText
                variant="b1-m"
                style={[
                  styles.tileLabel,
                  { color: colors.typography.tDisabled },
                ]}
              >
                {item.label}
              </StyledText>
            </View>
            <IconButton
              colorScheme="lightblue"
              size="sm"
              icon={
                <TickIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[3]}
                />
              }
            />
          </Pressable>
        );
      }
      return (
        <Pressable
          style={styles.tile}
          onPress={() => {
            onPress(item);
            logMatchLocationEvent(
              EventEnum.ChangeMatchLocationBS,
              'Select CTA',
              {
                options: matchCities?.map((_city) => _city?.label),
                selected_option: item?.label,
                serch_query: searchTerm,
              }
            );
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
    },
    [logMatchLocationEvent, matchCities, onPress, searchTerm, title]
  );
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
        placeholder={'Search a city'}
        onChangeText={onChangeText}
      />
      <Show
        when={isSearchResultsVisible}
        fallback={
          <View>
            {nearbyRegions && nearbyRegions.nearestRegions?.length > 0 ? (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  marginTop: dimensions[4],
                  marginBottom: dimensions[4],
                  maxWidth: Dimensions.get('window').width * 0.75,
                  alignSelf: 'flex-start',
                  justifyContent: 'flex-start',
                }}
              >
                {nearbyRegions.nearestRegions?.map((region) => (
                  <Pressable
                    key={region.matchCity}
                    style={{
                      paddingHorizontal: dimensions[3],
                      paddingVertical: dimensions[1],
                      borderWidth: 1.2,
                      borderColor: colors.divider.dividerBlueDiv,
                      borderRadius: borderRadii.md,
                      marginTop: dimensions[2],
                      marginRight: dimensions[3],
                    }}
                    onPress={() => {
                      logMatchLocationEvent(
                        EventEnum.ChangeMatchLocationBS,
                        'Quick action button',
                        {
                          options: nearbyRegions?.nearestRegions?.map(
                            (_region) => _region?.matchCity
                          ),
                          selected_option: region?.matchCity,
                        }
                      );

                      onPress({
                        label: region.matchCity,
                        locationLat: region.matchLocationLat || -1,
                        locationLon: region.matchLocationLon || -1,
                      });
                    }}
                  >
                    <StyledText
                      style={{ color: colors.typography.onyx }}
                      variant="b2-m"
                    >
                      {region.matchCity}
                    </StyledText>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <View style={styles.emptyState}>
              <View style={styles.matchLocationWrap}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/common/match-location.webp')}
                  style={styles.matchLocation}
                />
              </View>
            </View>
          </View>
        }
      >
        {!!matchCities && matchCities?.length > 0 ? (
          <View style={styles.searchResults}>
            <FlatList
              ItemSeparatorComponent={() => <View style={styles.divider} />}
              contentContainerStyle={styles.searchMenuList}
              data={matchCities ?? []}
              keyboardShouldPersistTaps="handled"
              renderItem={renderItem}
            />
          </View>
        ) : null}
      </Show>
    </View>
  );
};

export default ChangeLocationModal;
