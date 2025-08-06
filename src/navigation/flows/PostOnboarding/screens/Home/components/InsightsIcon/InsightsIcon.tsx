import Svg, { Circle, Path } from 'react-native-svg';
import { borderRadii, colors, dimensions } from '@foundation';
import { usePaginatedMemeInsightsQuery } from '@hooks';
import { View } from 'react-native';
import { Show } from '@components';
import { TabBarIconProps } from '../types';

const InsightsIcon = ({ isActive }: TabBarIconProps) => {
  console.log(isActive);
  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const allInsights = data?.pages?.flatMap((page) => page.insights.all) ?? [];
  const isUnreadInsight = allInsights.some((a) => !a.status);

  return (
    <View style={{ aspectRatio: 1, width: 24 }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Path
          d="M18.2339 0.221063L18.0567 1.24892C17.9719 1.74101 17.7339 2.1957 17.3751 2.55118C17.0162 2.90666 16.554 3.14571 16.0511 3.23584L15.2212 3.38448C15.1591 3.39563 15.103 3.42767 15.0625 3.47502C15.0221 3.52238 15 3.58206 15 3.64369C15 3.70531 15.0221 3.76499 15.0625 3.81235C15.103 3.8597 15.1591 3.89174 15.2212 3.90289L16.0854 4.0576C16.5804 4.1461 17.0363 4.37889 17.393 4.72531C17.7497 5.07172 17.9906 5.51549 18.0837 5.99813L18.2352 6.78484C18.2468 6.8453 18.2797 6.8999 18.3281 6.93919C18.3766 6.97849 18.4377 7 18.5007 7C18.5637 7 18.6247 6.97849 18.6732 6.93919C18.7217 6.8999 18.7546 6.8453 18.7661 6.78484L18.9176 5.99813C19.0106 5.51562 19.2512 5.07193 19.6077 4.72552C19.9642 4.3791 20.4198 4.14623 20.9146 4.0576L21.7788 3.90289C21.8409 3.89174 21.897 3.8597 21.9375 3.81235C21.9779 3.76499 22 3.70531 22 3.64369C22 3.58206 21.9779 3.52238 21.9375 3.47502C21.897 3.42767 21.8409 3.39563 21.7788 3.38448L20.9498 3.23584C20.4469 3.1458 19.9846 2.90681 19.6257 2.55137C19.2669 2.19592 19.0289 1.74126 18.9441 1.24918L18.7669 0.221326C18.7567 0.159579 18.7242 0.103409 18.6754 0.062861C18.6266 0.0223133 18.5646 3.17238e-05 18.5005 3.38496e-08C18.4364 -3.16561e-05 18.3744 0.0221887 18.3256 0.0626881C18.2767 0.103187 18.2442 0.159325 18.2339 0.221063Z"
          fill="#6A8F00"
        />
        <Path
          d="M20.3384 9.456V20.578C20.3384 21.9156 19.254 23 17.9163 23H4.76037C3.42273 23 2.33836 21.9156 2.33836 20.578V4.42202C2.33836 3.08437 3.42273 2 4.76037 2H13.2077"
          stroke="#6A8F00"
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <Circle
          cx={11.4832}
          cy={9.79078}
          r={2.7}
          stroke="#6A8F00"
          strokeWidth={1.2}
        />
        <Path
          d="M6 18.4554C6 11.1785 16.6616 10.6031 17 18.4554"
          stroke="#6A8F00"
          strokeLinecap="round"
          strokeWidth={1.2}
        />
      </Svg>
      {
        <Show when={isUnreadInsight}>
          <View
            style={{
              position: 'absolute',
              backgroundColor: colors.greenShades.gShadesGreen_9,
              borderRadius: borderRadii.full,
              padding: 1.6,
              height: dimensions[3],
              width: dimensions[3],
              right: -2,
              top: -2,
            }}
          >
            <View
              style={{
                width: '100%',
                height: '100%',
                borderRadius: borderRadii.full,
                backgroundColor: colors.semantics.cinnamonRed,
              }}
            />
          </View>
        </Show>
      }
    </View>
  );
};

export default InsightsIcon;
