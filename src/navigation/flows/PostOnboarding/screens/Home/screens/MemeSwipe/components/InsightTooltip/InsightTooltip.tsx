import { StyledText } from '@components';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors } from '@foundation';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import styles from './styles';
import {
  useFetchInitData,
  useInitDataMutation,
  usePaginatedMemeInsightsQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const InsightTooltip = () => {
  const { top } = useSafeAreaInsets();
  const { mutate: initData } = useInitDataMutation();
  const [visible, setVisible] = useState(false);
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
    notifyOnChangeProps: ['data'],
  });
  const { data: gender } = useUserDetailsQuery({
    select: (data) => data.gender,
  });

  const { data: intiData } = useFetchInitData();
  const shortcutTabVisible = useMemo(() => {
    return intiData?.userAppConfig.shortcutTabVisible;
  }, [intiData?.userAppConfig.shortcutTabVisible]);

  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const lastPage = data?.pages?.length
    ? data.pages[data.pages.length - 1]
    : undefined;
  const threshold = useMemo(() => (gender === 'Female' ? 25 : 50), [gender]);
  const triggered = useRef(false);

  const update = useCallback(() => {
    triggered.current = true;
    setVisible(true);
    initData({ shownInsightTabTooltip: true });
    const timer = setTimeout(() => {
      setVisible(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [initData]);

  useEffect(() => {
    const firstInsightGenerated = lastPage?.firstInsightGenerated ?? false;
    const showInsightTabTooltip = config?.shownInsightTabTooltip ?? true;
    const remainingSwipeCount = lastPage?.remainingSwipeCount;
    if (
      !triggered.current &&
      !showInsightTabTooltip &&
      !firstInsightGenerated &&
      remainingSwipeCount &&
      remainingSwipeCount < threshold
    ) {
      update();
    }
  }, [
    config?.shownInsightTabTooltip,
    lastPage?.firstInsightGenerated,
    lastPage?.remainingSwipeCount,
    threshold,
    update,
  ]);

  if (!visible) return null;
  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={[styles.tooltipWrapper, shortcutTabVisible && { top: top + 52 }]}
    >
      <View
        style={[
          styles.tipWrapper,
          shortcutTabVisible && { top: -12, right: 42 },
        ]}
      >
        <Tip
          color={colors.common.black}
          size={8}
          tipPosition={shortcutTabVisible ? 'up' : 'down'}
        />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          Something interesting is coming up ✨
        </StyledText>
      </View>
    </Animated.View>
  );
};

export default InsightTooltip;
