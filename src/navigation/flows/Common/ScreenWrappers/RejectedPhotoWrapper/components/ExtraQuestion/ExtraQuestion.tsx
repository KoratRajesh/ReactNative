import { Fragment, useRef } from 'react';
import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import {
  ArrowIcon,
  BaseButton,
  BottomModal,
  BottomModalRef,
  Divider,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

import type { Props } from './types';
import styles from './styles';
import L2Sheet from '../L2Sheet';
import L1Sheet from '../L1Sheet';

const questions = [
  'Why was my photo rejected?',
  'Why should I upload my photo?',
];

const ExtraQuestion = ({ isUnread, navigateToCSChat, flow }: Props) => {
  const l2SheetRef = useRef<BottomModalRef>(null);
  const l1SheetRef = useRef<BottomModalRef>(null);
  const onPressTalkToUs = () => {
    navigateToCSChat();
    if (flow === 'onboarding') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPhotoRejected,
        eventName: 'Talk to us',
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.RejectedFaceBlocker,
        eventName: 'Talk to us',
        properties: { flow },
      });
    }
  };
  return (
    <>
      <View style={styles.sheetsWrapper}>
        <View style={{ gap: 16 }}>
          <StyledText variant="h4">Got questions?</StyledText>
          <View style={{ gap: 12 }}>
            {questions.map((question, index) => {
              return (
                <Fragment key={question}>
                  <Pressable
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                    }}
                    onPress={() => {
                      index === 0
                        ? l1SheetRef.current?.present()
                        : l2SheetRef.current?.present();
                      if (flow === 'onboarding') {
                        AnalyticsManager.logEvent({
                          eventType: EventEnum.OnboardingPhotoRejected,
                          eventName: 'Got questions',
                          properties: { question },
                        });
                      } else {
                        AnalyticsManager.logEvent({
                          eventType: EventEnum.RejectedFaceBlocker,
                          eventName: `question press`,
                          properties: { question, flow },
                        });
                      }
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        gap: 8,
                        alignItems: 'center',
                      }}
                    >
                      <FastImage
                        source={require('@images/chat-list-screen/report.webp')}
                        style={{ height: 16, aspectRatio: 1 }}
                      />
                      <StyledText style={{ color: colors.typography.onyx }}>
                        {question}
                      </StyledText>
                    </View>
                    <ArrowIcon
                      color={colors.primary.yaleBlue}
                      size={dimensions[3]}
                    />
                  </Pressable>
                  <Show when={index !== questions.length - 1}>
                    <Divider color={colors.divider.dividerBlueDiv} />
                  </Show>
                </Fragment>
              );
            })}
            <View style={{ alignSelf: 'center', marginTop: 16 }}>
              <Show when={isUnread}>
                <View style={styles.unreadWrapper} />
              </Show>
              <BaseButton
                label="Talk to us"
                size="sm"
                variant="outline"
                icon={
                  <FastImage
                    source={require('@images/chat-list-screen/help-blue.webp')}
                    style={{
                      height: 16,
                      width: 16,
                    }}
                  />
                }
                onPress={onPressTalkToUs}
              />
            </View>
          </View>
        </View>
      </View>
      <BottomModal ref={l2SheetRef}>
        <L2Sheet />
      </BottomModal>
      <BottomModal ref={l1SheetRef}>
        <L1Sheet />
      </BottomModal>
    </>
  );
};

export default ExtraQuestion;
