import { BottomModal, BottomModalRef, StyledText } from '@components';
import { FlatList, Pressable, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { SchmoozedYouFilterFieldFlags, useSchmoozedYouMatchesV2 } from '@hooks';
import { useCallback, useEffect } from 'react';
import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { QueryKeyGenerator } from '@utils';
import VerificationModal from '../VerificationModal';
import styles from './styles';
import { useFetchSyBucketData } from '@hooks';
import { useQueryClient } from '@providers';
import { useRef } from 'react';
import { useUserDetailsQuery } from '@hooks';
import { colors } from '@foundation';

const FilterList = ({
  setOneTimeRef,
  selectedChip,
  setSelectedChip,
  activeFilterCount,
}: {
  setOneTimeRef: React.MutableRefObject<boolean>;
  selectedChip: string;
  setSelectedChip: (chip: string) => void;
  activeFilterCount: number;
}) => {
  const queryClient = useQueryClient();
  const flatlistRef = useRef<FlatList>(null);
  const { data: user } = useUserDetailsQuery();
  const { toggleFilter } = useFetchSyBucketData();
  const { data } = useSchmoozedYouMatchesV2({
    select: (data) => ({
      filterConfig: data.filterConfig,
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

  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });

  const onPressCheckbox = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Verification Filter Clicked',
      properties: {
        user_verification_state: verificationState,
      },
    });
    if (verificationState === 'VERIFIED') {
      toggleFilter('only_verified_profiles');
      setSelectedChip('only_verified_profiles');
    } else {
      verificationModalRef.current?.present();
    }
  }, [setSelectedChip, toggleFilter, verificationState]);

  const fieldFillStatus =
    queryClient.getQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField()
    );

  const shouldShowCount = useCallback(
    (itemKey: string) => {
      const isHometownFetching = fieldFillStatus?.isHometownFetching ?? false;
      // const isReligiousBeliefFetching =
      //   fieldFillStatus?.isReligiousBeliefFetching ?? false;
      // const isDatingIntentionsFetching =
      //   fieldFillStatus?.isDatingIntentionsFetching ?? false;

      const includeCountKeys = {
        only_with_hometown: !!user?.hometown && !isHometownFetching,
        // only_with_dating_intentions:
        //   !!user?.datingIntentions && !isDatingIntentionsFetching,
        // only_with_religious_belief:
        //   !!user?.religiousBelief && !isReligiousBeliefFetching,
      };
      return includeCountKeys[itemKey] ?? true;
    },
    [fieldFillStatus, user]
  );

  const isEmptyField = useCallback(
    (field: string) => {
      const map = {
        only_with_hometown: !user?.hometown,
        // only_with_religious_belief: !user?.religiousBelief,
        // only_with_dating_intentions: !user?.datingIntentions,
      };
      return map[field] ?? false;
    },
    [user]
  );

  const renderItem = useCallback(
    ({ item }) => {
      const onPress = () => {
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
      };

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
        <View style={styles.chipContainer}>
          <Pressable
            key={item.key}
            style={[
              styles.chipWrap,
              selectedChip === item.key
                ? styles.selectedChipWrap
                : styles.deSelectedChipWrap,
            ]}
            onPress={onPress}
          >
            {item.selectedIconUrl && item.unselectedIconUrl ? (
              <FastImage
                style={styles.icon}
                source={{
                  uri:
                    selectedChip === item.key
                      ? item.selectedIconUrl
                      : item.unselectedIconUrl,
                }}
              />
            ) : null}
            <StyledText
              variant="b2-m"
              style={{
                color:
                  selectedChip === item.key
                    ? colors.typography.vampireBlack
                    : colors.typography.onyx,
              }}
            >
              {title}
            </StyledText>
          </Pressable>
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
    if (activeFilterCount > 0) return true;
    if (filter.count > 0) return true;
    switch (filter.key) {
      case 'only_with_hometown':
        return fieldFillStatus?.isHometownUpdated ?? false;
      // case 'only_with_dating_intentions':
      //   return fieldFillStatus?.isDatingIntentionsUpdated ?? false;
      // case 'only_with_religious_belief':
      //   return fieldFillStatus?.isReligiousBeliefUpdated ?? false;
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
