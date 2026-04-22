import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { borderRadii, colors, dimensions } from '@foundation';
import { useMemo, useRef } from 'react';

import { StyledText } from '@components';
import type { TabBarIconProps } from '../types';
import { View } from 'react-native';
import styles from './styles';
import { useSchmoozedYouMatchesV2, useToPokeProfiles } from '@hooks';
import { useTabBarIconAnimation } from '../../hooks';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const HeartIcon = ({ isActive, theme }: TabBarIconProps) => {
  const pathRef = useRef(null); // Ref for AnimatedPath
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const { data } = useSchmoozedYouMatchesV2();
  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfilesCount = useMemo(
    () => pokeProfilesData?.suggestions?.length || 0,
    [pokeProfilesData]
  );
  const hasMatches = useMemo(() => {
    if (!data) return false;
    return data.bucketedSyMatches.some((bucket) => bucket.matches.length > 0);
  }, [data]);

  const count =
    data?.filterConfig.filters.find((filter) => filter.key === 'all')?.count ??
    0;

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

  return (
    <View style={{ aspectRatio: 1, width: 24 }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <AnimatedPath
          ref={pathRef}
          animatedProps={shapeProps}
          d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.501 5.501 0 10-7.78 7.78l1.06 1.06 6.3 6.924a2 2 0 002.96 0l6.3-6.924 1.06-1.06a5.5 5.5 0 000-7.78z"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
      </Svg>
      {hasMatches ? (
        <View style={[styles.wrapper, { minWidth: 16 }]}>
          <View style={styles.heartIcon}>
            <View>
              <StyledText
                numberOfLines={1}
                variant="c2-m"
                style={{
                  color: colors.common.white,
                }}
              >
                {count > 99 ? '99+' : count}
              </StyledText>
            </View>
          </View>
        </View>
      ) : pokeProfilesCount ? (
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
      ) : null}
    </View>
  );
};

export default HeartIcon;
