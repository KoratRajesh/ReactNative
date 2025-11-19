import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { PrimaryButton, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';

const IncreaseYourChanceModal = ({
  count,
  type,
  uri,
  onDismiss,
  onPressIncreaseChanceSend,
  onPressSchmoozeAnyway,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <View style={{ gap: 20 }}>
          <View style={{ alignSelf: 'center' }}>
            <FastImage
              resizeMode="cover"
              source={{ uri: uri }}
              style={styles.profileImage}
            />
            <View style={styles.nudgeIconWrap}>
              <FastImage
                resizeMode="contain"
                style={styles.nudgeIcon}
                source={
                  type === 'Supervibe'
                    ? require('@assets/images/chat-list-screen/suopervibe-s.webp')
                    : require('@assets/images/chat-list-screen/compliment-s.webp')
                }
              />
            </View>
          </View>
          <View style={styles.leftBalance}>
            <StyledText style={{ color: colors.greenShades.gShadesGreen_3 }}>
              {`${count} Left`}
            </StyledText>
          </View>
        </View>
        <View style={styles.infoView}>
          <Show
            when={type === 'Supervibe'}
            fallback={
              <StyledText
                variant="h2"
                style={{
                  color: colors.typography.vampireBlack,
                  textAlign: 'center',
                }}
              >
                Use a{' '}
                <StyledText
                  style={{ color: colors.primary.blueShadesBlue_4 }}
                  variant="h2"
                >
                  Compliment{' '}
                </StyledText>
                <StyledText variant="h2">instead, to get attention</StyledText>
              </StyledText>
            }
          >
            <StyledText
              variant="h2"
              style={{
                color: colors.typography.vampireBlack,
                textAlign: 'center',
              }}
            >
              Why not increase your{' '}
              <StyledText
                style={{ color: colors.primary.blueShadesBlue_4 }}
                variant="h2"
              >
                chance by 2x
              </StyledText>
              <StyledText variant="h2">?</StyledText>
            </StyledText>
          </Show>
          <View style={{ gap: 8 }}>
            <PrimaryButton
              label={`Send ${type}`}
              onPress={onPressIncreaseChanceSend}
            />
            <Pressable
              style={styles.bottomButton}
              onPress={onPressSchmoozeAnyway}
            >
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b2-m"
              >
                {'Send Schmooze anyway'}
              </StyledText>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
};

export default IncreaseYourChanceModal;
