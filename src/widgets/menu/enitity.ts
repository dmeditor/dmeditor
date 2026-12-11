import { DMEData } from '../../core/types';

export interface EntityMenu {
  loadedMenu?: string; //from server
  menuList: Array<{ text: string; identifier: string }>;
  settings?: {
    color?: string;
    direction?: 'horizontal' | 'vertical';
    mobileShownAs?: '' | 'popover';
    general?: DMEData.GeneralSettingType;
  };
}
