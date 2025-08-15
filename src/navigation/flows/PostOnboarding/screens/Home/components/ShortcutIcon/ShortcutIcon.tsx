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
import { Show } from '@components';
import { usePaginatedShortcutMatchQuery } from '@hooks';
const AnimatedPath = Animated.createAnimatedComponent(Path);

const ShortcutIcon = ({ isActive }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const { data: profilesList } = usePaginatedShortcutMatchQuery();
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
      <Svg fill="none" height="100%" viewBox="0 0 25 24" width="100%">
        <AnimatedPath
          animatedProps={props}
          d="M11.5 6V2.90422C11.5 2.55696 11.9121 2.37465 12.1691 2.60825L22.1744 11.704C22.349 11.8627 22.349 12.1373 22.1744 12.296L12.1691 21.3918C11.9121 21.6253 11.5 21.443 11.5 21.0958V18"
          stroke="#6A8F00"
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <AnimatedPath
          animatedProps={shapeProps}
          d="M3.69922 19.7314V4.26859C3.69922 3.97342 4.04952 3.81846 4.26793 4.01701L12.7725 11.7484C12.9209 11.8833 12.9209 12.1167 12.7725 12.2516L4.26793 19.983C4.04952 20.1815 3.69922 20.0266 3.69922 19.7314Z"
          fill="#EDFAC5"
          stroke="#6A8F00"
          strokeWidth={1.2}
        />
      </Svg>
      <Show when={totalProfiles > 0}>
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
    </View>
  );
};

export default ShortcutIcon;
