import { useRef } from 'react';
import { View, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import {
  ArrowIcon,
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  Divider,
  ReportIcon,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import styles from './styles';
import L2Sheet from '../L2Sheet';
import L1Sheet from '../L1Sheet';

const ExtraQuestion = ({ isUnread, navigateToCSChat }: Props) => {
  const l2SheetRef = useRef<BottomSheetRef>(null);
  const l1SheetRef = useRef<BottomSheetRef>(null);
  return (
    <>
      <View style={styles.sheetsWrapper}>
        <View style={{ gap: 16 }}>
          <StyledText variant="h4">Got questions?</StyledText>
          <View style={{ gap: 12 }}>
            <Pressable
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
              onPress={() => l1SheetRef.current?.present()}
            >
              <View
                style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}
              >
                <ReportIcon color={colors.primary.yaleBlue} size={16} />
                <StyledText style={{ color: colors.typography.onyx }}>
                  Why was my photo rejected?
                </StyledText>
              </View>
              <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
            </Pressable>
            <Divider color={colors.divider.dividerBlueDiv} />
            <Pressable
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
              onPress={() => l2SheetRef.current?.present()}
            >
              <View
                style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}
              >
                <FastImage
                  source={require('@assets/images/common/pronouns.webp')}
                  style={{ height: 16, aspectRatio: 1 }}
                />
                <StyledText style={{ color: colors.typography.onyx }}>
                  Why should I upload my photo?
                </StyledText>
              </View>
              <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
            </Pressable>
            <View style={{ alignSelf: 'center', marginTop: 12 }}>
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
                onPress={navigateToCSChat}
              />
            </View>
          </View>
        </View>
      </View>
      <BottomSheet ref={l2SheetRef}>
        <L2Sheet />
      </BottomSheet>
      <BottomSheet ref={l1SheetRef}>
        <L1Sheet />
      </BottomSheet>
    </>
  );
};

export default ExtraQuestion;
