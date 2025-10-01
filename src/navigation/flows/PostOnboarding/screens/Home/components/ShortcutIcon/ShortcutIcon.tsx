import Svg, { Path } from 'react-native-svg';
import { borderRadii, colors, dimensions } from '@foundation';
import { View } from 'react-native';
import { TabBarIconProps } from '../types';
import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import { useTabBarIconAnimation } from '../../hooks';
import { useMemo } from 'react';
import { Show, StyledText } from '@components';
import { useFetchInitData, usePaginatedShortcutMatchQuery } from '@hooks';
const AnimatedPath = Animated.createAnimatedComponent(Path);

const ShortcutIcon = ({ isActive }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const { data: profilesList } = usePaginatedShortcutMatchQuery();

  const { data: configData } = useFetchInitData({});
  const hideNewTag = useMemo(() => {
    return configData?.userAppConfig?.hideShortcutTabNewTag ?? false;
  }, [configData?.userAppConfig?.hideShortcutTabNewTag]);

  const totalProfiles: number = useMemo(() => {
    const data = profilesList?.pages;
    if (!data) return 0;
    return data[data.length - 1].pendingMatchesTotalCount;
  }, [profilesList]);

  const shapeProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.common.transparent, colors.background.arcticBlue]
      ),
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.greenShades.gShadesGreen_4, colors.primary.yaleBlue]
      ),
    };
  });

  const props = useAnimatedProps(() => {
    return {
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.greenShades.gShadesGreen_4, colors.primary.yaleBlue]
      ),
    };
  });

  return (
    <View style={{ aspectRatio: 1, width: 24 }}>
      <Svg fill="none" height="100%" viewBox="0 0 80 80" width="100%">
        <AnimatedPath
          animatedProps={shapeProps}
          d="M35.0649 10C41.5659 30.1544 20.7621 36.6558 17.5117 49.0085C13.5583 64.0326 24.0992 70.0756 36.1284 76.6667C14.3893 50.5797 68.0125 49.1304 44.8183 76.6667C63.2184 68.4874 69.4239 57.3569 59.7703 37.306C57.3415 42.9284 53.4356 46.1433 49.7453 46.3629C46.7349 46.5421 44.1301 43.9791 43.6015 41.0101C42.7766 36.3778 45.4672 31.3013 45.4672 24.3031C44.8176 17.1516 41.3343 13.9833 35.0649 10Z"
          strokeWidth={4}
        />
        <AnimatedPath
          animatedProps={props}
          d="M66.6665 3.3335V16.6668"
          strokeLinecap="round"
          strokeWidth={4}
        />
        <AnimatedPath
          animatedProps={props}
          d="M60 10H73.3333"
          strokeLinecap="round"
          strokeWidth={4}
        />
        <AnimatedPath
          animatedProps={props}
          d="M8.66553 26.6665V37.3332"
          strokeLinecap="round"
          strokeWidth={4}
        />
        <AnimatedPath
          animatedProps={props}
          d="M3.3335 32H14.0002"
          strokeLinecap="round"
          strokeWidth={4}
        />
      </Svg>
      <Show when={totalProfiles > 0 && hideNewTag}>
        <View
          style={{
            position: 'absolute',
            backgroundColor: colors.greenShades.gShadesGreen_9,
            borderRadius: borderRadii.full,
            padding: 1.6,
            height: dimensions[3],
            width: dimensions[3],
            right: -3,
            top: -3,
          }}
        >
          <View
            style={{
              width: '100%',
              height: '100%',
              borderRadius: borderRadii.full,
              backgroundColor: colors.semantics.cinnamonRed,
              padding: 1.6,
            }}
          />
        </View>
      </Show>
      <Show when={!hideNewTag}>
        <View
          style={{
            alignItems: 'center',
            position: 'absolute',
            backgroundColor: colors.greenShades.gShadesGreen_9,
            borderRadius: borderRadii.full,
            paddingHorizontal: 2,
            paddingVertical: 1.5,
            left: 2,
            right: -12,
            top: -6,
          }}
        >
          <View
            style={{
              borderRadius: borderRadii.full,
              backgroundColor: colors.semantics.cinnamonRed,
              paddingHorizontal: 2,
              paddingVertical: 1.5,
            }}
          >
            <StyledText style={{ color: colors.common.white }} variant="c2-m">
              New
            </StyledText>
          </View>
        </View>
      </Show>
    </View>
  );
};

export default ShortcutIcon;
