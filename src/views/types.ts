import type { GroupFilter } from '../components/GroupTabs';
import type { Update } from '../domain/actions';
import type { AppData } from '../domain/types';

/** 화면 공통 props */
export interface ViewProps {
  data: AppData;
  update: Update;
  today: string;
  group: GroupFilter;
  setGroup: (g: GroupFilter) => void;
}
