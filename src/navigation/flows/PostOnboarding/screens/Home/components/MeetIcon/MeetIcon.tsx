import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import { StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { borderRadii, colors } from '@foundation';
import { StyledText, Show } from '@components';
import type { TabBarIconProps } from '../types';
import { useMemo } from 'react';
import { useFetchInitData, useOracleCuratedForYouQuery } from '@hooks';
import { useTabBarIconAnimation } from '../../hooks';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const border = '#49594E';

const MeetIcon = ({ isActive, theme }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const { data } = useOracleCuratedForYouQuery({});
  const { data: configData } = useFetchInitData({});
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const meetTabClickedDate = useMemo(() => {
    return configData?.userAppConfig?.meetTabClickedDate ?? '';
  }, [configData?.userAppConfig?.meetTabClickedDate]);

  const hasMatches = useMemo(() => {
    if (!data) return false;
    return data.categories.some((category) => category.profiles.length > 0);
  }, [data]);
  const isClickedToday = meetTabClickedDate === today;

  const count =
    data?.categories.reduce(
      (acc, category) => acc + category.profiles.length,
      0
    ) ?? 0;

  const isDark = theme === 'dark';
  const inactiveColor = isDark ? '#95A4B2' : colors.greenShades.gShadesGreen_4;
  const activeColor = isDark ? '#EBFFAF' : colors.primary.yaleBlue;
  const activeFillColor = isDark
    ? colors.common.transparent
    : colors.primary.blueShadesBlue_8;

  const shapeProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.common.transparent, activeFillColor]
      ),
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [inactiveColor, activeColor]
      ),
    };
  });

  const strokeProps = useAnimatedProps(() => {
    return {
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [inactiveColor, activeColor]
      ),
    };
  });

  return (
    <View style={{ aspectRatio: 1, width: 24 }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <G clipPath="url(#clip0_7939_6913)">
          <AnimatedPath
            animatedProps={shapeProps}
            d="M12.2958 4.64367L5.95123 2.49414L3.17764 8.66535C1.79088 14.4552 9.21019 15.842 10.7356 10.9882L12.2958 4.64367Z"
            strokeWidth={1.2}
          />
          <AnimatedPath
            animatedProps={strokeProps}
            d="M5.22693 13.6152L2.7168 20.9173"
            strokeWidth={1.2}
          />
          <AnimatedPath
            animatedProps={strokeProps}
            d="M0.894531 20.2773L4.54557 21.5609"
            strokeLinecap="round"
            strokeWidth={1.2}
          />
          <AnimatedPath
            animatedProps={shapeProps}
            d="M18.5108 2.5587L12.2258 4.87654L13.9494 11.4192C16.5116 16.7932 23.1527 13.2065 21.287 8.47311L18.5108 2.5587Z"
            strokeWidth={1.2}
          />
          <AnimatedPath
            animatedProps={strokeProps}
            d="M18.655 13.9783L21.2945 21.2346"
            strokeWidth={1.2}
          />
          <AnimatedPath
            animatedProps={strokeProps}
            d="M19.4727 21.8848L23.1187 20.5872"
            strokeLinecap="round"
            strokeWidth={1.2}
          />
        </G>
        <Defs>
          <ClipPath id="clip0_7939_6913">
            <Rect fill="white" height={24} width={24} />
          </ClipPath>
        </Defs>
      </Svg>
      <Show when={hasMatches}>
        <Show
          when={isClickedToday}
          fallback={
            <View
              style={[
                styles.wrapper,
                {
                  minWidth: 14,
                  backgroundColor: isDark
                    ? border
                    : colors.greenShades.gShadesGreen_9,
                },
              ]}
            >
              <View style={styles.heartIcon}>
                <View>
                  <StyledText
                    variant="c2-m"
                    style={{
                      color: colors.common.white,
                    }}
                  >
                    {count > 99 ? '99' : count}
                  </StyledText>
                </View>
              </View>
            </View>
          }
        >
          <View
            style={{
              position: 'absolute',
              backgroundColor: isDark
                ? border
                : colors.greenShades.gShadesGreen_9,
              borderRadius: borderRadii.full,
              height: 5,
              aspectRatio: 1,
              right: 4,
              top: 1,
              padding: 1,
            }}
          >
            <View style={styles.redDot} />
          </View>
        </Show>
      </Show>
    </View>
  );
};

const styles = StyleSheet.create({
  heartIcon: {
    alignItems: 'center',
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  redDot: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii.full,
    height: '100%',
    padding: 1,
    width: '100%',
  },
  wrapper: {
    borderRadius: borderRadii.full,
    padding: 1,
    position: 'absolute',
    right: -8,
    top: -4,
  },
});

export default MeetIcon;
