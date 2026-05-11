import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';

import { useTabBarIconAnimation } from '../../hooks';
import { useRef } from 'react';
import { borderRadii, colors, dimensions } from '@foundation';
import firestore from '@react-native-firebase/firestore';
import type { TabBarIconProps } from '../types';
import {
  useChatUnreadQuery,
  useCSChatRoomIdQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useState } from 'react';
import { Show } from '@components';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const border1 = '#E3F1B5';
const border2 = '#364546';

const ChatIcon = ({ isActive, theme }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const pathRef = useRef(null); // Ref for AnimatedPath
  const dot1Ref = useRef(null); // Ref for first dot Rect
  const topLineRef = useRef(null); // Ref for top line Rect
  const dot2Ref = useRef(null); // Ref for second dot Rect
  const bottomLineRef = useRef(null); // Ref for bottom line Rect

  const { data: unreadData } = useChatUnreadQuery();
  const [isUnread, setIsUnread] = useState(false);

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const { data: csChatroomId } = useCSChatRoomIdQuery({});

  const isDark = theme === 'dark';
  const inactiveColor = isDark ? '#95A4B2' : colors.greenShades.gShadesGreen_4;
  const activeColor = isDark ? '#EBFFAF' : colors.primary.yaleBlue;
  const activeFillColor = isDark
    ? colors.common.transparent
    : colors.primary.blueShadesBlue_8;

  useEffect(() => {
    if (!csChatroomId) {
      return;
    }
    const query = firestore()
      .collection('support-chatrooms_v2')
      .doc(csChatroomId);

    const unsubscribe = query.onSnapshot((doc) => {
      if (doc.exists() === false) {
        return;
      }
      const chatroom = doc.data();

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
          setIsUnread(true);
        } else {
          if (unreadData)
            setIsUnread(
              unreadData?.isFriendUnread || unreadData?.isMatchUnread
            );
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [csChatroomId, userId, unreadData]);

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

  const dotAnimationProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [inactiveColor, activeColor]
      ),
      opacity: interpolate(activeAnimation.value, [0, 1], [1, 1]),
    };
  });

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

  const lineFillColor = !isActive ? inactiveColor : activeColor;
  const bgColor = isActive
    ? border1
    : isDark
    ? border2
    : colors.greenShades.gShadesGreen_8;

  return (
    <View style={{ aspectRatio: 1, width: dimensions[6] }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <AnimatedPath
          ref={pathRef}
          animatedProps={shapeProps}
          d="m1.475 16.068-.006-.016v-.001a10.966 10.966 0 0 1-.358-7.587 11.2 11.2 0 0 1 4.68-6.06A11.583 11.583 0 0 1 13.35.678c2.649.31 5.102 1.52 6.932 3.418a11.067 11.067 0 0 1 3.094 6.966 11.015 11.015 0 0 1-2.166 7.294 11.412 11.412 0 0 1-6.432 4.253c-2.48.61-5.006.21-7.375-.86l-.247.547.247-.547a.987.987 0 0 0-1.076.177c-1.059.982-2.007 1.346-2.854 1.445-.793.093-1.535-.039-2.29-.198.796-1.1.964-2.459.906-3.683-.061-1.28-.375-2.511-.582-3.322l-.004-.015-.01-.044-.019-.042Z"
          strokeWidth={1.2}
        />
        <AnimatedRect
          ref={dot1Ref}
          animatedProps={dotAnimationProps}
          height={1.4}
          rx={0.7}
          width={1.4}
          x={5.538}
          y={9.231}
        />
        <AnimatedRect
          ref={topLineRef}
          animatedProps={topLineProps}
          fill={lineFillColor}
          height={1.4}
          rx={0.7}
          y={9.231}
        />
        <AnimatedRect
          ref={dot2Ref}
          animatedProps={dotAnimationProps}
          height={1.4}
          rx={0.7}
          width={1.4}
          x={5.538}
          y={12.923}
        />
        <AnimatedRect
          ref={bottomLineRef}
          animatedProps={bottomLineProps}
          fill={lineFillColor}
          height={1.4}
          rx={0.7}
          width={6.462}
          y={12.923}
        />
      </Svg>
      <Show when={isUnread}>
        <View
          style={{
            position: 'absolute',
            backgroundColor: bgColor,
            borderRadius: borderRadii.full,
            height: 5,
            aspectRatio: 1,
            right: 2,
            top: 0.5,
            padding: 1,
          }}
        >
          <View
            style={{
              width: '100%',
              height: '100%',
              borderRadius: borderRadii.full,
              backgroundColor: colors.semantics.cinnamonRed,
              padding: 1,
            }}
          />
        </View>
      </Show>
    </View>
  );
};

export default ChatIcon;
