import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import { colors } from '@foundation';

const header = `Supervibes and Compliments credited to you as part of your Premium Subscription expire and replenish weekly.`;
const infoData = [
  `For example, if you purchase a subscription on Monday, you'll lose access to the unused Supervibes and Compliments on the following Monday.`,
  `If you have an active premium subscription and also have Supervibes or Compliments purchased separately, the items part of your Subscription will be used first. `,
  `Supervibes and Compliments purchased separately do not have an expiry date.`,
];

const InfoSheet = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.textWrapper}>
        <StyledText style={styles.header} variant="h4">
          Supervibes & Compliments as part of Premium Subscription
        </StyledText>
        <StyledText style={{ color: colors.typography.onyx }} variant="b1-m">
          {header}
        </StyledText>
        <View style={styles.infoWrapper}>
          {infoData.map((item) => (
            <View key={item} style={styles.bulletWrapper}>
              <StyledText>{`\u2022`}</StyledText>
              <StyledText style={styles.bulletText}>{item}</StyledText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default InfoSheet;
