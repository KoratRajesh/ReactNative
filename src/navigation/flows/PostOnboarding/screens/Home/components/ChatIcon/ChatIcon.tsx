import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';

import { useTabBarIconAnimation } from '../../hooks';

import { animatedIconPropAdapter } from '@utils';

import { borderRadii, colors, dimensions } from '@foundation';

import firestore from '@react-native-firebase/firestore';
import type { TabBarIconProps } from '../types';
import {
  useChatListQuery,
  useCSChatRoomIdQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '@providers';
import { Show } from '@components';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

const ChatIcon = ({ isActive }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });

  const [isUnread, setIsUnread] = useState(false);
  const database = useDatabase();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data: matches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });

  const { data: friends } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });

  const { data: csChatroomId } = useCSChatRoomIdQuery();

  const checkIfAnyChatroomIsUnread = useCallback(() => {
    if (!matches || !friends) return false;
    const combinedList = [...matches, ...friends];

    for (const chatroom of combinedList) {
      if (chatroom) {
        const parsedChatroom = chatroom;
        const lastMessageDetails = parsedChatroom.lastMessageDetails;
        const users = parsedChatroom.userList;
        const user = users.find((user) => user.userId === userId);
        const lastReadTime = user?.lastReadTime ?? 0;

        if (parsedChatroom.isDeleted || lastMessageDetails?.type === 'memeDrop')
          continue;

        if (
          (!!lastMessageDetails &&
            lastMessageDetails.createdAt > lastReadTime &&
            lastMessageDetails.senderId !== userId) ||
          lastReadTime === 0
        )
          return true;
      }
    }
    return false;
  }, [friends, matches, userId]);

  useEffect(() => {
    const query = firestore()
      .collection('support-chatrooms_v2')
      .doc(csChatroomId);

    const unsubscribe = query.onSnapshot((doc) => {
      const chatroom = doc.data();

      if (chatroom) {
        const lastMessageDetails = chatroom.last_message_details;
        const users = chatroom.users;
        const user = users.find((user) => user.user_id === userId);
        const lastReadTime = user?.last_read_time ?? 0;

        if (
          !!lastMessageDetails &&
          lastMessageDetails.created_at > lastReadTime &&
          lastMessageDetails.sender_id !== userId
        ) {
          setIsUnread(true);
        } else {
          setIsUnread(checkIfAnyChatroomIsUnread());
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [csChatroomId, database, userId, checkIfAnyChatroomIsUnread]);

  const shapeProps = useAnimatedProps(
    () => {
      return {
        fill: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [colors.pastelGreen, colors.babyBlue]
        ),
        stroke: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [colors.mossGreen, colors.steelBlue]
        ),
      };
    },
    [],
    animatedIconPropAdapter
  );

  const dotAnimationProps = useAnimatedProps(
    () => {
      return {
        fill: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [colors.transparent, colors.steelBlue]
        ),
        opacity: activeAnimation.value,
      };
    },
    [],
    animatedIconPropAdapter
  );

  const topLineProps = useAnimatedProps(() => {
    return {
      width: interpolate(activeAnimation.value, [0, 1], [12.923, 10]),
      x: interpolate(activeAnimation.value, [0, 1], [5.538, 8]),
    };
  });

  const bottomLineProps = useAnimatedProps(() => {
    return {
      x: interpolate(activeAnimation.value, [0, 1], [5.538, 8]),
    };
  });

  return (
    <View style={{ aspectRatio: 24 / 25, width: dimensions[6] }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 25" width="100%">
        <AnimatedPath
          animatedProps={shapeProps}
          d="m1.475 16.068-.006-.016v-.001a10.966 10.966 0 0 1-.358-7.587 11.2 11.2 0 0 1 4.68-6.06A11.583 11.583 0 0 1 13.35.678c2.649.31 5.102 1.52 6.932 3.418a11.067 11.067 0 0 1 3.094 6.966 11.015 11.015 0 0 1-2.166 7.294 11.412 11.412 0 0 1-6.432 4.253c-2.48.61-5.006.21-7.375-.86l-.247.547.247-.547a.987.987 0 0 0-1.076.177c-1.059.982-2.007 1.346-2.854 1.445-.793.093-1.535-.039-2.29-.198.796-1.1.964-2.459.906-3.683-.061-1.28-.375-2.511-.582-3.322l-.004-.015-.01-.044-.019-.042Z"
          strokeWidth={1.2}
        />
        <AnimatedRect
          animatedProps={dotAnimationProps}
          height={1.4}
          rx={0.7}
          width={1.4}
          x={5.538}
          y={9.231}
        />
        <AnimatedRect
          animatedProps={topLineProps}
          fill={!isActive ? colors.shadyGreen : colors.steelBlue}
          height={1.4}
          rx={0.7}
          y={9.231}
        />
        <AnimatedRect
          animatedProps={dotAnimationProps}
          height={1.4}
          rx={0.7}
          width={1.4}
          x={5.538}
          y={12.923}
        />
        <AnimatedRect
          animatedProps={bottomLineProps}
          fill={!isActive ? colors.shadyGreen : colors.steelBlue}
          height={1.4}
          rx={0.7}
          width={6.462}
          y={12.923}
        />
      </Svg>
      {
        <Show when={isUnread}>
          <View
            style={{
              position: 'absolute',
              backgroundColor: colors.cinnabarRed,
              borderColor: colors.tidalGreen,
              borderWidth: 1.6,
              height: dimensions[3],
              width: dimensions[3],
              borderRadius: borderRadii['full'],
              top: -3,
              right: -3,
            }}
          />
        </Show>
      }
    </View>
  );
};

export default ChatIcon;
