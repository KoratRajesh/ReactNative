import { Image, View } from 'react-native';

import { Tooltip } from './components';
import { InnerShadowView } from '../ShadowView';
import Show from '../Show';
import Stack from '../Stack';

import styles from './styles';
import { dimensions, gridSystem } from '@foundation';

import { Props } from './types';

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
      <Stack gap={dimensions[3.5]} style={styles.dogeTooltipWrapper}>
        <View style={styles.tooltipWrapper}>
          <Show when={!!message}>
            <Tooltip message={message ?? ''} width={TOOLTIP_WIDTH} />
          </Show>
        </View>
        <Image
          source={require('@images/common/doge.webp')}
          style={styles.doge}
        />
      </Stack>
      <InnerShadowView style={{ ...styles.shadowBox, ...style }} {...props}>
        {children}
      </InnerShadowView>
    </View>
  );
};

export default DogeContainer;
