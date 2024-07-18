import Svg, { Ellipse, Path } from 'react-native-svg';
import { borderRadii, colors, dimensions } from '@foundation';

import { Show } from '@components';
import { View } from 'react-native';
import { useAIBotFeatureQuery } from '@hooks';

const BotIcon = () => {
  const { data } = useAIBotFeatureQuery({});
  return (
    <View>
      <Svg fill="none" height={24} viewBox="0 0 25 24" width={25}>
        <Path
          d="M3.6 12.86A5.26 5.26 0 018.86 7.6h7.28a5.26 5.26 0 015.26 5.26v5.279a5.26 5.26 0 01-5.26 5.26H8.86a5.26 5.26 0 01-5.26-5.26V12.86z"
          stroke="#6A8F00"
          strokeWidth={1.2}
        />
        <Path
          d="M4.593 21.523c6.319 2.14 9.763 2.124 15.72 0"
          stroke="#6A8F00"
          strokeWidth={0.744186}
        />
        <Ellipse cx={8.87207} cy={14.3179} fill="#6A8F00" rx={1.5} ry={1.875} />
        <Path
          d="M19.125 3.301c0 .019-.018.151-.336.362-.3.199-.766.397-1.386.571-1.234.347-2.968.567-4.903.567-1.935 0-3.669-.22-4.903-.567-.62-.174-1.086-.372-1.386-.57-.318-.212-.336-.344-.336-.363 0-.018.018-.15.336-.361.3-.199.765-.397 1.386-.571C8.831 2.022 10.565 1.8 12.5 1.8c1.935 0 3.669.221 4.903.568.62.174 1.086.372 1.386.57.318.212.336.344.336.362z"
          stroke="#6A8F00"
        />
        <Path
          d="M21 19l.053-8 1.87 1.925a3 3 0 01-.047 4.229L21 19zM4 19l-.053-8-1.87 1.925a3 3 0 00.047 4.229L4 19z"
          fill="#6A8F00"
        />
        <Ellipse cx={16.03} cy={14.3179} fill="#6A8F00" rx={1.5} ry={1.875} />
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
