import Svg, { Ellipse, Path } from 'react-native-svg';
import { borderRadii, colors, dimensions } from '@foundation';

import { Show } from '@components';
import { View } from 'react-native';
import { useAIBotFeatureQuery } from '@hooks';

const BotIcon = () => {
  const { data } = useAIBotFeatureQuery({});
  return (
    <View>
      <Svg fill="none" height={24} viewBox="0 0 24 24" width={24}>
        <Path
          d="M3.1 12.858a5.26 5.26 0 015.26-5.26h7.28a5.26 5.26 0 015.26 5.26v5.28a5.26 5.26 0 01-5.26 5.26H8.36a5.26 5.26 0 01-5.26-5.26v-5.28z"
          fill="#EBFFAF"
          stroke="#6A8F00"
          strokeWidth={1.2}
        />
        <Ellipse cx={15.8} cy={14.0414} fill="#6A8F00" rx={1.2} ry={1.6} />
        <Ellipse cx={8.2} cy={14.0414} fill="#6A8F00" rx={1.2} ry={1.6} />
        <Path
          d="M4.093 21.521c6.319 2.14 9.763 2.124 15.72 0"
          stroke="#6A8F00"
          strokeWidth={0.744186}
        />
        <Path
          d="M18.4 3.1v0c0 .003 0 .03-.038.085-.041.061-.12.145-.26.243-.279.198-.723.402-1.325.582-1.196.36-2.886.59-4.777.59s-3.58-.23-4.777-.59c-.603-.18-1.046-.384-1.326-.582a1.042 1.042 0 01-.26-.243C5.6 3.13 5.6 3.103 5.6 3.1h0c0-.004 0-.03.038-.085.041-.061.12-.145.26-.243.279-.198.722-.402 1.325-.582C8.419 1.83 10.109 1.6 12 1.6s3.58.23 4.777.59c.602.18 1.046.384 1.326.582.138.098.217.182.26.243.037.056.037.081.037.085v0z"
          fill="#EBFFAF"
          stroke="#6A8F00"
          strokeWidth={1.2}
        />
        <Path
          d="M20.5 18.998l.043-8 1.694 2.18a3 3 0 01-.041 3.734L20.5 18.998zM3.5 18.998l-.043-8-1.694 2.18a3 3 0 00.041 3.734L3.5 18.998z"
          fill="#6A8F00"
        />
      </Svg>
      {
        <Show
          when={
            !(
              data?.chatroomDetails.chatroomMeta.cupid?.chatroomId ||
              data?.chatroomDetails.chatroomMeta.rant?.chatroomId
            )
          }
        >
          <View
            style={{
              position: 'absolute',
              backgroundColor: colors.semantics.cinnamonRed,
              borderColor: colors.background.tidalGreen,
              borderWidth: 1.6,
              height: dimensions[3],
              width: dimensions[3],
              borderRadius: borderRadii['full'],
              top: 2,
              right: -3,
            }}
          />
        </Show>
      }
    </View>
  );
};

export default BotIcon;
