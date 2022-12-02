import { Portal } from '@gorhom/portal';

import { Condition } from '@components';

import { Props } from './types';

const KeyboardAccessoryView = ({ isVisible = false, children }: Props) => {
  return (
    <Condition isTrue={isVisible}>
      <Portal hostName="KeyboardAccessoryViewPortalHost">{children}</Portal>
    </Condition>
  );
};

export { KeyboardAccessoryView };
