import { Show } from '@components';
import { borderRadii, colors } from '@foundation';
import { useFetchInitData, usePaginatedShortcutMatchQuery } from '@hooks';
import { useMemo } from 'react';
import { View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTabBarIconAnimation } from '../../hooks';
import { TabBarIconProps } from '../types';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const border1 = '#E3F1B5';
const border2 = '#364546';

const ShortcutIcon = ({ isActive, theme }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const { data: configData } = useFetchInitData({});

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const isClickedToday =
    configData?.userAppConfig?.shortcutTabClickedDate === today;
  const { data: profilesList } = usePaginatedShortcutMatchQuery({
    enabled: !isClickedToday,
  });
  const totalProfiles = profilesList?.pages[0]?.pendingMatchesTotalCount ?? 0;
  const isDark = theme === 'dark';
  const inactiveColor = isDark ? '#95A4B2' : colors.greenShades.gShadesGreen_4;
  const activeColor = isDark ? '#EBFFAF' : colors.primary.yaleBlue;
  const activeFillColor = isDark
    ? colors.common.transparent
    : colors.background.arcticBlue;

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

  const bgColor = isActive
    ? border1
    : isDark
    ? border2
    : colors.greenShades.gShadesGreen_8;

  return (
    <View style={{ aspectRatio: 1, width: 24 }}>
      <Svg fill="none" height="100%" viewBox="0 0 80 80" width="100%">
        <AnimatedPath
          animatedProps={shapeProps}
          d="M35.0649 10C41.5659 30.1544 20.7621 36.6558 17.5117 49.0085C13.5583 64.0326 24.0992 70.0756 36.1284 76.6667C14.3893 50.5797 68.0125 49.1304 44.8183 76.6667C63.2184 68.4874 69.4239 57.3569 59.7703 37.306C57.3415 42.9284 53.4356 46.1433 49.7453 46.3629C46.7349 46.5421 44.1301 43.9791 43.6015 41.0101C42.7766 36.3778 45.4672 31.3013 45.4672 24.3031C44.8176 17.1516 41.3343 13.9833 35.0649 10Z"
          strokeWidth={4}
        />
      </Svg>
      <Show when={totalProfiles > 0 && !isClickedToday}>
        <View
          style={{
            position: 'absolute',
            backgroundColor: bgColor,
            borderRadius: borderRadii.full,
            height: 5,
            aspectRatio: 1,
            right: 4,
            top: 1,
            padding: 1,
          }}
        >
          <View
            style={{
              width: '100%',
              height: '100%',
              borderRadius: borderRadii.full,
              backgroundColor: colors.semantics.cinnamonRed,
              padding: 1,
            }}
          />
        </View>
      </Show>
    </View>
  );
};

export default ShortcutIcon;
