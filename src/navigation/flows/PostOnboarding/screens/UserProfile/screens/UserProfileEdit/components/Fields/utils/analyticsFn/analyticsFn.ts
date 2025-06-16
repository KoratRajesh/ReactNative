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
};
const editTile = (field: Field, hasData: boolean) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Edit ${field} Button`,
    properties: { hasData },
  });
};
const saveButton = (field: Field, option: string) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Save ${field} Button`,
    properties: { option_selected: option },
  });
};
const deleteButton = (field: Field) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Delete ${field} Button`,
  });
};
const updateButton = (field: Field) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.EditProfile,
    eventName: `Update ${field} Button`,
  });
};
export {
  editTile as editTileAnalyticsFn,
  saveButton as saveButtonAnalyticsFn,
  deleteButton as deleteButtonAnalyticsFn,
  updateButton as updateButtonAnalyticsFn,
};
