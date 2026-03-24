import { BottomModal, BottomModalRef, StyledText } from '@components';
import { FlatList, Pressable, View } from 'react-native';
import {
  SchmoozedYouFilterFieldFlags,
  useOracleCuratedForYouQuery,
} from '@hooks';
import { useCallback, useEffect, useMemo } from 'react';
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
  filterConfig,
}: {
  setOneTimeRef: React.MutableRefObject<boolean>;
  selectedChip: string;
  setSelectedChip: (chip: string) => void;
  activeFilterCount: number;
  filterConfig?: {
    filters: Array<{
      labelName: string;
      key: string;
      selectedIconUrl: string | null;
      unselectedIconUrl: string | null;
      backendFilterKey: string | null;
      mixpanelKey: string;
      bottomSheetConfig: { description: string };
      count: number;
      countDisplayThreshold: number;
    }>;
  };
}) => {
  const queryClient = useQueryClient();
  const flatlistRef = useRef<FlatList>(null);
  const { data: user } = useUserDetailsQuery();
  const { toggleFilter } = useFetchSyBucketData();
  useEffect(() => {
    if (!setOneTimeRef.current) {
      setSelectedChip('all');
    }
    setOneTimeRef.current = true;
  }, [setOneTimeRef, setSelectedChip]);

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
      const includeCountKeys = {
        only_with_hometown: !!user?.hometown && !isHometownFetching,
      };
      return includeCountKeys[itemKey] ?? true;
    },
    [fieldFillStatus, user]
  );

  const isEmptyField = useCallback(
    (field: string) => {
      const map = { only_with_hometown: !user?.hometown };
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
            no_of_profiles: item.count,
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

      const isMatchmaker = item.key === 'only_matchmaker_profiles';
      const showCount = isMatchmaker
        ? item.count > 0
        : shouldShowCount(item.key);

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
                    ? colors.primary.yaleBlue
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

  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const hideMatchMaker = useMemo(() => {
    if (!curatedForYou) return true;
    const hasProfiles =
      curatedForYou.categories?.some((cat) => cat.profiles.length > 0) ?? false;
    return (
      !hasProfiles &&
      !curatedForYou.captureAboutMe &&
      !curatedForYou.captureIdealMatch
    );
  }, [curatedForYou]);

  useEffect(() => {
    if (selectedChip === 'only_matchmaker_profiles' && hideMatchMaker) {
      setSelectedChip('all');
      toggleFilter('all');
    }
  }, [hideMatchMaker, selectedChip, setSelectedChip, toggleFilter]);

  const visibleFilters = filterConfig?.filters.filter((filter) => {
    if (activeFilterCount > 0) return true;
    if (filter.count > 0) return true;
    switch (filter.key) {
      case 'only_with_hometown':
        return fieldFillStatus?.isHometownUpdated ?? false;
      case 'only_matchmaker_profiles':
        return !hideMatchMaker;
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
