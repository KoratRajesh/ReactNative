import { AnalyticsManager, EventEnum } from '@managers';

import { Field } from './types';

export const fields = {
  Hometown: 'Hometown',
  Languages: 'Languages',
  Drinking: 'Drinking',
  Smoking: 'Smoking',
  Height: 'Height',
  'Religious Beliefs': 'Religious Beliefs',
  'Dating Intention': 'Dating Intention',
  School: 'School',
  Work: 'Work',
  'Zodiac sign': 'Zodiac sign',
};
const editTile = (field: Field, hasData: boolean, flowName: string) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Edit ${field} Button`,
    properties: { hasData, onboarding_mode: flowName },
  });
};
const saveButton = (field: Field, option: string, flowName: string) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Save ${field} Button`,
    properties: { option_selected: option, onboarding_mode: flowName },
  });
};
const deleteButton = (field: Field, flowName: string) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Delete ${field} Button`,
    properties: { onboarding_mode: flowName },
  });
};
const updateButton = (field: Field, flowName: string) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Update ${field} Button`,
    properties: { onboarding_mode: flowName },
  });
};
export {
  editTile as editTileAnalyticsFn,
  saveButton as saveButtonAnalyticsFn,
  deleteButton as deleteButtonAnalyticsFn,
  updateButton as updateButtonAnalyticsFn,
};
