import { BottomModal, BottomModalRef, Chip } from '@components';
import { FlatList, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect } from 'react';
import {
  SchmoozedYouFilterFieldFlags,
  useFetchSYFilters,
  useSchmoozedYouMatchesV2,
} from '@hooks';

import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import VerificationModal from '../VerificationModal';
import { useFetchSyBucketData } from '@hooks';
import { useRef } from 'react';
import { useUserDetailsQuery } from '@hooks';
import styles from './styles';
import { QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';

const FilterList = ({
  setOneTimeRef,
  selectedChip,
  setSelectedChip,
}: {
  setOneTimeRef: React.MutableRefObject<boolean>;
  selectedChip: string;
  setSelectedChip: (chip: string) => void;
}) => {
  const queryClient = useQueryClient();
  const flatlistRef = useRef<FlatList>(null);
  const { data: user } = useUserDetailsQuery();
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

  const fieldFillStatus =
    queryClient.getQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField()
    );

  const shouldShowCount = useCallback(
    (itemKey: string) => {
      const isHometownFetching = fieldFillStatus?.isHometownFetching ?? false;
      const isReligiousBeliefFetching =
        fieldFillStatus?.isReligiousBeliefFetching ?? false;
      const isDatingIntentionsFetching =
        fieldFillStatus?.isDatingIntentionsFetching ?? false;

      const includeCountKeys = {
        only_with_hometown: !!user?.hometown && !isHometownFetching,
        only_with_dating_intentions:
          !!user?.datingIntentions && !isDatingIntentionsFetching,
        only_with_religious_belief:
          !!user?.religiousBelief && !isReligiousBeliefFetching,
      };
      return includeCountKeys[itemKey] ?? true;
    },
    [fieldFillStatus, user]
  );

  const isEmptyField = useCallback(
    (field: string) => {
      const map = {
        only_with_hometown: !user?.hometown,
        only_with_religious_belief: !user?.religiousBelief,
        only_with_dating_intentions: !user?.datingIntentions,
      };
      return map[field] ?? false;
    },
    [user]
  );

  const renderItem = useCallback(
    ({ item }) => {
      const getDisplayCount = (count, threshold = 500) =>
        count > threshold ? `${threshold}+` : count.toString();
      const showCount = shouldShowCount(item.key);
      const title = showCount
        ? `${item.labelName} (${getDisplayCount(
            item.count,
            item.countDisplayThreshold
          )})`
        : item.labelName;
      return (
        <View style={{ marginRight: 8 }}>
          <Chip
            iconPosition="left"
            isSelected={selectedChip === item.key}
            label={title}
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
            onPress={() => {
              if (item.key === selectedChip) return;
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
                if (!isEmptyField(item.key)) {
                  toggleFilter(item.key);
                }
              }
            }}
          />
        </View>
      );
    },
    [
      shouldShowCount,
      selectedChip,
      onPressCheckbox,
      setSelectedChip,
      isEmptyField,
      toggleFilter,
    ]
  );
  const verificationModalRef = useRef<BottomModalRef>(null);

  const visibleFilters = data?.filterConfig?.filters.filter((filter) => {
    if (filter.count > 0) return true;
    switch (filter.key) {
      case 'only_with_hometown':
        return fieldFillStatus?.isHometownUpdated ?? false;
      case 'only_with_dating_intentions':
        return fieldFillStatus?.isDatingIntentionsUpdated ?? false;
      case 'only_with_religious_belief':
        return fieldFillStatus?.isReligiousBeliefUpdated ?? false;
      default:
        return false;
    }
  });

  const onScrollToIndexFailed = useCallback((info) => {
    const wait = new Promise((resolve) => setTimeout(resolve, 500));
    wait.then(() => {
      flatlistRef.current?.scrollToIndex({
        index: info.index,
        animated: true,
        viewPosition: 0.5,
      });
    });
  }, []);

  useEffect(() => {
    if (selectedChip) {
      const index = visibleFilters?.findIndex(
        (chip) => chip.key === selectedChip
      );
      if (index != undefined && index >= 0) {
        flatlistRef.current?.scrollToIndex({
          index,
          animated: true,
          viewPosition: 0.5,
        });
      }
    }
  }, [selectedChip, visibleFilters]);

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={flatlistRef}
        horizontal
        contentContainerStyle={styles.contentContainerStyle}
        data={visibleFilters}
        initialScrollIndex={0}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        onScrollToIndexFailed={onScrollToIndexFailed}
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
