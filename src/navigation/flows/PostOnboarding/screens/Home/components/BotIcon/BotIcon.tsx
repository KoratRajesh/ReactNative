import Svg, { Ellipse, Path } from 'react-native-svg';
import { borderRadii, colors, dimensions } from '@foundation';
import { useEffect, useState, useRef } from 'react';
import { QueryKeyGenerator } from '@utils';
import { Show } from '@components';
import { UserProfile } from '@types';
import { View } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useAIBotFeatureQuery } from '@hooks';
import { useQueryClient } from '@providers';
import { TabBarIconProps } from '../types';
import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import { useTabBarIconAnimation } from '../../hooks';
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

const BotIcon = ({ isActive }: TabBarIconProps) => {
  const mainPathRef = useRef(null); // Ref for main body Path
  const mouthPathRef = useRef(null); // Ref for mouth Path
  const headPathRef = useRef(null); // Ref for head Path
  const leftEyeRef = useRef(null); // Ref for left eye Ellipse
  const rightEyeRef = useRef(null); // Ref for right eye Ellipse
  const earsPathRef = useRef(null); // Ref for ears Path

  const activeAnimation = useTabBarIconAnimation({ isActive });
  const { data } = useAIBotFeatureQuery({});
  const client = useQueryClient();
  const userId = client.getQueryData<UserProfile>(
    QueryKeyGenerator.SelfUser()
  )?.userId;
  const [isUnread, setIsUnread] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const query = firestore()
      .collection('ai-chatrooms')
      .where('user_ids', 'array-contains', userId);

    const unsubscribe = query.onSnapshot((snapshot) => {
      let unread = false;
      snapshot.docChanges().forEach(async (changedSnapshot) => {
        const chatroom = changedSnapshot.doc.data();
        if (chatroom) {
          const lastMessageDetails = chatroom.last_message_details;
          const users = chatroom.users;
          const user = users?.find((user) => user.user_id === userId);
          const lastReadTime = user?.last_read_time ?? 0;

          if (
            !!lastMessageDetails &&
            lastMessageDetails.created_at > lastReadTime &&
            lastMessageDetails.sender_id !== userId
          ) {
            unread = true;
          }
        }
      });
      setIsUnread(unread);
    });
    return () => {
      unsubscribe();
    };
  }, [userId]);

  const shapeProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.common.transparent, colors.primary.blueShadesBlue_8]
      ),
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.greenShades.gShadesGreen_4, colors.primary.yaleBlue]
      ),
    };
  });

  const earProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.greenShades.gShadesGreen_4, colors.primary.yaleBlue]
      ),
    };
  });

  return (
    <View>
      <Svg fill="none" height={24} viewBox="0 0 24 24" width={24}>
        <AnimatedPath
          ref={mainPathRef}
          animatedProps={shapeProps}
          d="M3.1 12.858a5.26 5.26 0 015.26-5.26h7.28a5.26 5.26 0 015.26 5.26v5.28a5.26 5.26 0 01-5.26 5.26H8.36a5.26 5.26 0 01-5.26-5.26v-5.28z"
          strokeWidth={1.2}
        />
        <AnimatedEllipse
          ref={leftEyeRef}
          animatedProps={earProps}
          cx={8.2}
          cy={14.0414}
          rx={1.2}
          ry={1.6}
        />
        <AnimatedEllipse
          ref={rightEyeRef}
          animatedProps={earProps}
          cx={15.8}
          cy={14.0414}
          rx={1.2}
          ry={1.6}
        />
        <AnimatedPath
          ref={mouthPathRef}
          animatedProps={shapeProps}
          d="M4.093 21.521c6.319 2.14 9.763 2.124 15.72 0"
          strokeWidth={0.744186}
        />
        <AnimatedPath
          ref={headPathRef}
          animatedProps={shapeProps}
          d="M18.4 3.1v0c0 .003 0 .03-.038.085-.041.061-.12.145-.26.243-.279.198-.723.402-1.325.582-1.196.36-2.886.59-4.777.59-1.89 0-3.58-.23-4.777-.59-.603-.18-1.046-.384-1.326-.582a1.042 1.042 0 01-.26-.243C5.6 3.13 5.6 3.103 5.6 3.1h0c0-.004 0-.03.038-.085.041-.061.12-.145.26-.243.279-.198.722-.402 1.325-.582C8.419 1.83 10.109 1.6 12 1.6s3.58.23 4.777.59c.602.18 1.046.384 1.326.582.138.098.217.182.26.243.037.056.037.081.037.085v0z"
          strokeWidth={1.2}
        />
        <AnimatedPath
          ref={earsPathRef}
          animatedProps={earProps}
          d="M20.5 18.998l.043-8 1.694 2.18a3 3 0 01-.041 3.734L20.5 18.998zM3.5 18.998l-.043-8-1.694 2.18a3 3 0 00.041 3.734L3.5 18.998z"
        />
      </Svg>
      <Show
        when={
          !(
            data?.chatroomDetails.chatroomMeta.cupid?.chatroomId ||
            data?.chatroomDetails.chatroomMeta.rant?.chatroomId
          ) || isUnread
        }
      >
        <View
          style={{
            position: 'absolute',
            backgroundColor: colors.greenShades.gShadesGreen_9,
            borderRadius: borderRadii.full,
            padding: 1.6,
            height: dimensions[3],
            width: dimensions[3],
            right: -3,
            top: -2,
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

export default BotIcon;
