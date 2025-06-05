import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors, dimensions } from '@foundation';

import { StyledText } from '@components';
import type { TabBarIconProps } from '../types';
import { View } from 'react-native';
import { animatedIconPropAdapter } from '@utils';
import styles from './styles';
import { useMemo } from 'react';
import { useSchmoozedYouMatchesV2 } from '@hooks';
import { useTabBarIconAnimation } from '../../hooks';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const HeartIcon = ({ isActive }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const { data } = useSchmoozedYouMatchesV2();

  const hasMatches = useMemo(() => {
    if (!data) return false;
    return data.bucketedSyMatches.some((bucket) => bucket.matches.length > 0);
  }, [data]);

  const count =
    data?.filterConfig.filters.find((filter) => filter.key === 'all')?.count ??
    0;
  const fillColor = colors.common.transparent;

  const shapeProps = useAnimatedProps(
    () => {
      return {
        fill: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [fillColor, colors.primary.blueShadesBlue_8]
        ),
        stroke: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [colors.greenShades.gShadesGreen_4, colors.primary.yaleBlue]
        ),
      };
    },
    [],
    animatedIconPropAdapter
  );

  return (
    <View style={{ aspectRatio: 24 / 25, width: 27 }}>
      <Svg fill="none" height="100%" viewBox="0 0 25 25" width="100%">
        <AnimatedPath
          animatedProps={shapeProps}
          d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.501 5.501 0 10-7.78 7.78l1.06 1.06 6.3 6.924a2 2 0 002.96 0l6.3-6.924 1.06-1.06a5.5 5.5 0 000-7.78z"
          fill={colors.primary.blueShadesBlue_8}
          stroke={colors.primary.yaleBlue}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
      </Svg>
      {hasMatches ? (
        <View
          style={[
            count < 10
              ? {
                  width: dimensions[6],
                  height: dimensions[5],
                  padding: 0,
                  alignContent: 'center',
                  justifyContent: 'center',
                  alignItems: 'center',
                }
              : {},
            styles.heartIcon,
          ]}
        >
          <StyledText
            variant="c1-m"
            style={{
              color: colors.common.white,
              alignSelf: 'center',
            }}
          >
            {count > 99 ? '99+' : count}
          </StyledText>
        </View>
      ) : null}
    </View>
  );
};

export default HeartIcon;
