import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import type { TabBarIconProps } from '../types';
import { borderRadii, colors, dimensions } from '@foundation';
import { usePaginatedMemeInsightsQuery } from '@hooks';
import { useRef } from 'react';
import { useTabBarIconAnimation } from '../../hooks';
import { View } from 'react-native';
import { Show } from '@components';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const InsightsIcon = ({ isActive }: TabBarIconProps) => {
  const starPathRef = useRef(null); // Ref for animated star Path
  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const allInsights = data?.pages?.flatMap((page) => page.insights.all) ?? [];
  const isUnreadInsight = allInsights.some((a) => !a.status);
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const starProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.greenShades.gShadesGreen_4, colors.primary.yaleBlue] // Green to blue for read
      ),
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.greenShades.gShadesGreen_4, colors.primary.yaleBlue] // Green to blue for read
      ),
    };
  });

  return (
    <View style={{ aspectRatio: 24 / 25, width: 27 }}>
      <Svg fill="none" height="100%" viewBox="0 0 25 24" width="100%">
        <AnimatedPath
          ref={starPathRef}
          animatedProps={starProps}
          d="M18.405 1.026l-.203 1.18a2.767 2.767 0 01-.783 1.495 2.882 2.882 0 01-1.52.786l-.953.17a.312.312 0 00-.182.105.298.298 0 000 .387c.047.054.111.091.182.104l.992.178a2.883 2.883 0 011.502.766c.41.398.686.907.793 1.461l.174.904c.013.07.05.132.106.177a.315.315 0 00.397 0 .301.301 0 00.106-.177l.174-.904a2.769 2.769 0 01.793-1.46c.409-.398.932-.666 1.5-.768l.992-.177a.312.312 0 00.182-.104.298.298 0 000-.387.312.312 0 00-.182-.104l-.952-.171a2.88 2.88 0 01-1.52-.786 2.766 2.766 0 01-.782-1.495l-.204-1.18a.3.3 0 00-.105-.182.315.315 0 00-.402 0 .3.3 0 00-.105.182z"
          stroke="#6A8F00"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
        <Path
          d="M18.71 10.9v9.579a2.422 2.422 0 01-2.422 2.422h-10.9a2.422 2.422 0 01-2.421-2.422V7.377a2.422 2.422 0 012.422-2.422h7.156"
          stroke="#6A8F00"
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <Circle
          cx={10.8295}
          cy={11.9719}
          r={2.40229}
          stroke="#6A8F00"
          strokeWidth={1.28236}
        />
        <Path
          d="M6.427 18.928c0-5.842 8.56-6.304 8.832 0"
          stroke="#6A8F00"
          strokeLinecap="round"
          strokeWidth={1.28236}
        />
      </Svg>
      {
        <Show when={isUnreadInsight}>
          <View
            style={{
              position: 'absolute',
              backgroundColor: colors.semantics.cinnamonRed,
              borderColor: colors.background.tidalGreen,
              borderWidth: 1.6,
              height: dimensions[3],
              width: dimensions[3],
              borderRadius: borderRadii.full,
              right: 0,
            }}
          />
        </Show>
      }
    </View>
  );
};

export default InsightsIcon;
