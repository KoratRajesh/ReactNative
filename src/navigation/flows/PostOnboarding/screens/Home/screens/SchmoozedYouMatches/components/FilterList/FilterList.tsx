import { BottomModal, BottomModalRef, Chip } from '@components';
import { FlatList, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect } from 'react';
import { useFetchSYFilters, useSchmoozedYouMatchesV2 } from '@hooks';

import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
import FastImage from 'react-native-fast-image';
import VerificationModal from '../VerificationModal';
import { useFetchSyBucketData } from '@hooks';
import { useRef } from 'react';
import { useUserDetailsQuery } from '@hooks';

const FilterList = ({
  setOneTimeRef,
  selectedChip,
  setSelectedChip,
}: {
  setOneTimeRef: React.MutableRefObject<boolean>;
  selectedChip: string;
  setSelectedChip: (chip: string) => void;
}) => {
  const { toggleFilter } = useFetchSyBucketData();
  const { data } = useSchmoozedYouMatchesV2({
    select: (data) => ({
      filterConfig: data.filterConfig,
      totalCounts: data.totalCounts,
    }),
  });
  useEffect(() => {
    if (!setOneTimeRef.current) {
      if (primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) !== 'all') {
        primitiveStorage.set(MetaInfoStorageKeys.SYFilter, 'all');
        toggleFilter('all');
      }
      setSelectedChip('all');
    }
    setOneTimeRef.current = true;
  }, [setOneTimeRef, setSelectedChip, toggleFilter]);

  const { data: onlyVerifiedProfiles } = useFetchSYFilters({
    select: (data) => data.onlyVerifiedProfiles,
  });

  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });

  const onPressCheckbox = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Verification Filter Clicked',
      properties: {
        user_verification_state: verificationState,
        only_verified_profiles: !onlyVerifiedProfiles,
      },
    });
    if (verificationState === 'VERIFIED') {
      toggleFilter('only_verified_profiles');
      setSelectedChip('only_verified_profiles');
    } else {
      verificationModalRef.current?.present();
    }
  }, [onlyVerifiedProfiles, setSelectedChip, toggleFilter, verificationState]);

  const renderItem = useCallback(
    ({ item }) => {
      return (
        <View style={{ marginRight: 8 }}>
          <Chip
            iconPosition="left"
            isSelected={selectedChip === item.key}
            size="md"
            icon={
              item.selectedIconUrl && item.unselectedIconUrl ? (
                <FastImage
                  source={{
                    uri:
                      selectedChip === item.key
                        ? item.selectedIconUrl
                        : item.unselectedIconUrl,
                  }}
                  style={{
                    width: 16,
                    height: 16,
                  }}
                />
              ) : (
                <View />
              )
            }
            label={
              item.labelName +
              ` (${
                item.count > (data?.filterConfig.countDisplayThreshold ?? 500)
                  ? data?.filterConfig.countDisplayThreshold + '+'
                  : item.count
              })`
            }
            onPress={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.SchmoozedYouScreen,
                eventName: 'Filter Clicked',
                properties: {
                  filter: item.mixpanelKey,
                },
              });
              if (item.key == 'only_verified_profiles') {
                onPressCheckbox();
              } else {
                setSelectedChip(item.key);
                toggleFilter(item.key);
              }
            }}
          />
        </View>
      );
    },
    [
      selectedChip,
      data?.filterConfig.countDisplayThreshold,
      onPressCheckbox,
      setSelectedChip,
      toggleFilter,
    ]
  );
  const verificationModalRef = useRef<BottomModalRef>(null);

  const visibleFilters = data?.filterConfig?.filters.filter(
    (filter) => filter.count > 0
  );

  return (
    <View
      style={{
        paddingHorizontal: 20,
      }}
    >
      <FlatList
        horizontal
        data={visibleFilters}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
      />
      <BottomModal ref={verificationModalRef}>
        <VerificationModal
          onClose={() => verificationModalRef.current?.dismiss()}
        />
      </BottomModal>
    </View>
  );
};

export default FilterList;
