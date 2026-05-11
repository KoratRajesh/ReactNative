import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { TabBarIconProps } from '../types';
import { View } from 'react-native';
import { useTabBarIconAnimation } from '../../hooks';
import { useMemo } from 'react';
import { useFetchInitData } from '@hooks';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const AiSearchIcon = ({ isActive, theme }: TabBarIconProps) => {
  const { data: configData } = useFetchInitData({});
  const hideAiSearchStar = useMemo(() => {
    return configData?.userAppConfig?.hideAiSearchStar ?? false;
  }, [configData?.userAppConfig?.hideAiSearchStar]);

  const activeAnimation = useTabBarIconAnimation({ isActive });
  const isDark = theme === 'dark';
  const inactiveColor = isDark ? '#95A4B2' : '#6A8F00';
  const activeColor = isDark ? '#EBFFAF' : '#0F5E92';

  const circleProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        ['transparent', isDark ? 'transparent' : '#DEEDF7']
      ),
    };
  });

  const pathProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [inactiveColor, activeColor]
      ),
    };
  });

  const starProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [hideAiSearchStar ? inactiveColor : '#EA3822', activeColor]
      ),
    };
  });

  return (
    <View>
      <Svg fill="none" height={24} viewBox="0 0 23 23" width={24}>
        <G clipPath="url(#clip0_10288_11760)">
          <AnimatedCircle
            animatedProps={circleProps}
            cx={8.95215}
            cy={10.0762}
            r={7}
          />
          <AnimatedPath
            animatedProps={pathProps}
            clipRule="evenodd"
            d="M5.81862 3.25877C6.09266 3.12328 6.42509 3.23491 6.56081 3.50877C6.69637 3.78288 6.58385 4.11627 6.30984 4.25194C6.14367 4.33412 5.98235 4.42286 5.82644 4.51756C3.23425 6.09233 2.0669 9.34695 3.20632 12.2705C4.48378 15.5478 8.17604 17.1698 11.4534 15.8926C14.5847 14.6721 16.2039 11.2459 15.2278 8.08495C15.1378 7.79285 15.302 7.48189 15.594 7.39159C15.8862 7.30152 16.1962 7.4666 16.2864 7.75877C17.0659 10.2836 16.434 12.9497 14.7942 14.8486C14.8268 14.8696 14.8584 14.8933 14.887 14.9219L20.1487 20.1836C20.3648 20.3999 20.3649 20.7505 20.1487 20.9668C19.9325 21.183 19.5818 21.1829 19.3655 20.9668L14.1038 15.7051C14.0754 15.6767 14.0514 15.6456 14.0305 15.6133C13.4024 16.1564 12.6737 16.605 11.8557 16.9238C8.00839 18.4232 3.67371 16.5201 2.17409 12.6728C0.836135 9.23994 2.20701 5.42051 5.25027 3.57127C5.43357 3.45992 5.62355 3.35525 5.81862 3.25877Z"
            fillRule="evenodd"
          />
          <AnimatedPath
            animatedProps={starProps}
            d="M12.0018 0.201245L11.8178 1.26863C11.7298 1.77966 11.4826 2.25183 11.11 2.62098C10.7373 2.99014 10.2573 3.23838 9.73504 3.33197L8.87326 3.48634C8.80876 3.49791 8.75047 3.53118 8.7085 3.58036C8.66654 3.62953 8.64355 3.69151 8.64355 3.75551C8.64355 3.81951 8.66654 3.88148 8.7085 3.93066C8.75047 3.97983 8.80876 4.0131 8.87326 4.02468L9.77065 4.18534C10.2847 4.27724 10.7581 4.51899 11.1286 4.87873C11.4991 5.23846 11.7491 5.6993 11.8459 6.20051L12.0032 7.01747C12.0152 7.08026 12.0494 7.13696 12.0997 7.17777C12.15 7.21857 12.2134 7.24091 12.2789 7.24091C12.3443 7.24091 12.4077 7.21857 12.458 7.17777C12.5084 7.13696 12.5425 7.08026 12.5545 7.01747L12.7119 6.20051C12.8084 5.69944 13.0582 5.23868 13.4285 4.87895C13.7987 4.51921 14.2719 4.27738 14.7857 4.18534L15.6831 4.02468C15.7476 4.0131 15.8059 3.97983 15.8478 3.93066C15.8898 3.88148 15.9128 3.81951 15.9128 3.75551C15.9128 3.69151 15.8898 3.62953 15.8478 3.58036C15.8059 3.53118 15.7476 3.49791 15.6831 3.48634L14.8221 3.33197C14.2999 3.23847 13.8198 2.99029 13.4472 2.62118C13.0745 2.25206 12.8274 1.77991 12.7393 1.26891L12.5554 0.201519C12.5447 0.137396 12.511 0.0790656 12.4603 0.0369584C12.4097 -0.0051488 12.3453 -0.0282874 12.2787 -0.0283203C12.2121 -0.0283532 12.1477 -0.00527824 12.097 0.0367788C12.0463 0.0788359 12.0125 0.137133 12.0018 0.201245Z"
          />
        </G>
        <Defs>
          <ClipPath id="clip0_10288_11760">
            <Rect fill="white" height={22.1538} width={22.1538} />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

export default AiSearchIcon;
