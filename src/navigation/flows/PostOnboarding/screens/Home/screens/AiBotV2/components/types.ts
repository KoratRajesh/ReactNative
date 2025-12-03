import React from 'react';

type CallTimeEndedProps = {
  onExtendCall: () => void;
  title: string;
  icon: React.ReactNode;
  buttonLabel: string;
  infoText: string;
  infoIcon: React.ReactNode;
  personaId: number;
  hasFreeCallSeconds: boolean;
};
export { CallTimeEndedProps };
