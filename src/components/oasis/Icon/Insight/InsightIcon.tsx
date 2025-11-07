import { Circle, Path } from 'react-native-svg';
import Svg from 'react-native-svg';
import { borderRadii, colors, dimensions } from '@foundation';
import { Props } from '../types';
import { usePaginatedMemeInsightsQuery } from '@hooks';
import { View } from 'react-native';
import Show from '@components/oasis/Show';
import React from 'react';

const InsightIcon = ({ color = colors.primary.yaleBlue, size = 20 }: Props) => {
  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const allInsights = data?.pages?.flatMap((page) => page.insights.all) ?? [];
  const isUnreadInsight = allInsights.some((a) => !a.status);

  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Path
          d="M15.1949 0.184219L15.0473 1.04076C14.9766 1.45084 14.7783 1.82975 14.4792 2.12598C14.1802 2.42222 13.795 2.62143 13.3759 2.69653L12.6843 2.8204C12.6326 2.82969 12.5858 2.85639 12.5521 2.89585C12.5184 2.93532 12.5 2.98505 12.5 3.03641C12.5 3.08776 12.5184 3.13749 12.5521 3.17696C12.5858 3.21642 12.6326 3.24312 12.6843 3.25241L13.4045 3.38133C13.817 3.45508 14.1969 3.64908 14.4942 3.93776C14.7914 4.22643 14.9921 4.59624 15.0698 4.99844L15.196 5.65403C15.2057 5.70441 15.233 5.74992 15.2735 5.78266C15.3139 5.81541 15.3647 5.83333 15.4172 5.83333C15.4697 5.83333 15.5206 5.81541 15.561 5.78266C15.6014 5.74992 15.6288 5.70441 15.6384 5.65403L15.7647 4.99844C15.8422 4.59635 16.0427 4.22661 16.3397 3.93793C16.6368 3.64925 17.0165 3.4552 17.4289 3.38133L18.149 3.25241C18.2008 3.24312 18.2475 3.21642 18.2812 3.17696C18.3149 3.13749 18.3333 3.08776 18.3333 3.03641C18.3333 2.98505 18.3149 2.93532 18.2812 2.89585C18.2475 2.85639 18.2008 2.82969 18.149 2.8204L17.4581 2.69653C17.039 2.6215 16.6538 2.42234 16.3548 2.12614C16.0557 1.82993 15.8574 1.45105 15.7867 1.04098L15.6391 0.184439C15.6306 0.132982 15.6035 0.0861739 15.5629 0.0523841C15.5222 0.0185944 15.4705 2.64365e-05 15.4171 2.8208e-08C15.3637 -2.63801e-05 15.312 0.0184906 15.2713 0.05224C15.2306 0.0859895 15.2035 0.132771 15.1949 0.184219Z"
          fill={color}
        />
        <Path
          d="M16.9487 7.87984V17.1482C16.9487 18.2629 16.0451 19.1665 14.9304 19.1665H3.96708C2.85238 19.1665 1.94873 18.2629 1.94873 17.1482V3.68485C1.94873 2.57015 2.85238 1.6665 3.96708 1.6665H11.0065"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.6}
        />
        <Circle
          cx={9.56934}
          cy={8.15869}
          r={2.15}
          stroke={color}
          strokeWidth={1.2}
        />
        <Path
          d="M5 15.3795C5 9.31539 13.8846 8.83591 14.1667 15.3795"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
      </Svg>
      {
        <Show when={isUnreadInsight}>
          <Show when={isUnreadInsight}>
            <View
              style={{
                position: 'absolute',
                backgroundColor: colors.background.arcticBlue,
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
                }}
              />
            </View>
          </Show>
        </Show>
      }
    </View>
  );
};

export default React.memo(InsightIcon);
