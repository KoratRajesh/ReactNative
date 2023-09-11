import { View } from 'react-native';

import FastImage from 'react-native-fast-image';

import { Tooltip } from './components';
import { InnerShadowView } from '../ShadowView';
import Show from '../Show';

import styles from './styles';
import { gridSystem } from '@foundation';

import type { Props } from './types';

const {
  screenGrid: { getWidthByColumns },
} = gridSystem;

const TOOLTIP_WIDTH = getWidthByColumns(6) - getWidthByColumns(2);

const DogeContainer = ({
  children,
  message,
  style,
  wrapperStyle,
  ...props
}: Props) => {
  return (
    <View style={wrapperStyle}>
      <View style={styles.dogeTooltipWrapper}>
        <View style={styles.tooltipWrapper}>
          <Show when={!!message}>
            <Tooltip message={message ?? ''} width={TOOLTIP_WIDTH} />
          </Show>
        </View>
        <FastImage
          source={require('@images/common/doge.webp')}
          style={styles.doge}
        />
      </View>
      <InnerShadowView style={{ ...styles.shadowBox, ...style }} {...props}>
        {children}
      </InnerShadowView>
    </View>
  );
};

export default DogeContainer;
