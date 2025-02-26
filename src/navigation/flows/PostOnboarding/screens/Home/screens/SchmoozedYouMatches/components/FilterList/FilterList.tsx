import { BottomModal, BottomModalRef, Chip } from '@components';
import { FlatList, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect, useMemo } from 'react';
import { useFetchSYFilters, useSchmoozedYouMatchesV2 } from '@hooks';

import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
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
  useEffect(() => {
    if (!setOneTimeRef.current) {
      if (primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) !== 'All') {
        primitiveStorage.set(MetaInfoStorageKeys.SYFilter, 'All');
        toggleFilter('All');
      }
      setSelectedChip('All');
    }
    setOneTimeRef.current = true;
  }, [setOneTimeRef, setSelectedChip, toggleFilter]);

  const { data: onlyVerifiedProfiles } = useFetchSYFilters({
    select: (data) => data.onlyVerifiedProfiles,
  });

  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });

  const { data: totalCounts } = useSchmoozedYouMatchesV2({
    select: (data) => data.totalCounts,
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
      toggleFilter('Verified');
      setSelectedChip('Verified');
    } else {
      verificationModalRef.current?.present();
    }
  }, [onlyVerifiedProfiles, setSelectedChip, toggleFilter, verificationState]);

  const renderItem = useCallback(
    ({ item }) => {
      let label = item;
      switch (item) {
        case 'All':
          label += ` (${totalCounts?.totalSyMatchesCount})`;
          break;
        case 'Verified':
          label += ` (${totalCounts?.totalVerifiedProfiles})`;
          break;
        case 'Active today':
          label += ` (${totalCounts?.totalActiveTodayCount})`;
          break;
        case 'Dating goal':
          label += ` (${totalCounts?.totalWithDatingIntentionsCount})`;
          break;
        case 'Filled prompts':
          label += ` (${totalCounts?.totalWithPromptsCount})`;
          break;
        case 'Hometown':
          label += ` (${totalCounts?.totalWithHometownCount})`;
          break;
        case 'Religious belief':
          label += ` (${totalCounts?.totalWithReligiousBeliefCount})`;
          break;
      }
      return (
        <View style={{ marginRight: 8 }}>
          <Chip
            isSelected={selectedChip === item}
            label={label}
            size="md"
            onPress={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.SchmoozedYouScreen,
                eventName: 'Filter Clicked',
                properties: {
                  filter: item,
                },
              });
              if (item == 'Verified') {
                onPressCheckbox();
              } else {
                setSelectedChip(item);
                toggleFilter(item);
              }
            }}
          />
        </View>
      );
    },
    [
      selectedChip,
      totalCounts?.totalSyMatchesCount,
      totalCounts?.totalVerifiedProfiles,
      totalCounts?.totalActiveTodayCount,
      totalCounts?.totalWithDatingIntentionsCount,
      totalCounts?.totalWithPromptsCount,
      totalCounts?.totalWithHometownCount,
      totalCounts?.totalWithReligiousBeliefCount,
      setSelectedChip,
      onPressCheckbox,
      toggleFilter,
    ]
  );
  const verificationModalRef = useRef<BottomModalRef>(null);

  const visibleFilters = useMemo(() => {
    const list: string[] = [];
    if ((totalCounts?.totalSyMatchesCount ?? 0) > 0) {
      list.push('All');
    }
    if ((totalCounts?.totalVerifiedProfiles ?? 0) > 0) {
      list.push('Verified');
    }
    if ((totalCounts?.totalActiveTodayCount ?? 0) > 0) {
      list.push('Active today');
    }

    if ((totalCounts?.totalWithDatingIntentionsCount ?? 0) > 0) {
      list.push('Dating goal');
    }
    if ((totalCounts?.totalWithPromptsCount ?? 0) > 0) {
      list.push('Filled prompts');
    }
    if ((totalCounts?.totalWithHometownCount ?? 0) > 0) {
      list.push('Hometown');
    }
    if ((totalCounts?.totalWithReligiousBeliefCount ?? 0) > 0) {
      list.push('Religious belief');
    }

    return list;
  }, [totalCounts]);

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
