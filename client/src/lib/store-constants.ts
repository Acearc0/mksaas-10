export const STORE_IMAGES = {
  hero: '/images/hero.jpg',
  craftHands: '/images/craft-hands.jpg',
  strawMacro: '/images/straw-macro.jpg',
} as const;

export type RoomSceneId = 'living' | 'dining' | 'study';

export interface RoomScene {
  id: RoomSceneId;
  label: string;
  imageUrl: string;
  wallX: number;
  wallY: number;
  wallWidth: number;
  wallHeight: number;
}

export const ROOM_SCENES: RoomScene[] = [
  {
    id: 'living',
    label: 'Living room',
    imageUrl: '/images/room-living.jpg',
    wallX: 50,
    wallY: 34,
    wallWidth: 26,
    wallHeight: 44,
  },
  {
    id: 'dining',
    label: 'Dining room',
    imageUrl: '/images/room-dining.jpg',
    wallX: 50,
    wallY: 34,
    wallWidth: 25,
    wallHeight: 43,
  },
  {
    id: 'study',
    label: 'Study',
    imageUrl: '/images/room-study.jpg',
    wallX: 50,
    wallY: 33,
    wallWidth: 23,
    wallHeight: 42,
  },
];

export type FrameId = 'oak' | 'ebony' | 'brass' | 'float';

export interface FrameOption {
  id: FrameId;
  label: string;
  className: string;
  paddingClassName: string;
}

export const FRAME_OPTIONS: FrameOption[] = [
  {
    id: 'oak',
    label: 'Natural oak',
    className: 'frame-oak',
    paddingClassName: 'p-[5px] sm:p-[9px]',
  },
  {
    id: 'ebony',
    label: 'Ebony',
    className: 'frame-ebony',
    paddingClassName: 'p-[5px] sm:p-[9px]',
  },
  {
    id: 'brass',
    label: 'Brushed brass',
    className: 'frame-brass',
    paddingClassName: 'p-[4px] sm:p-[7px]',
  },
  {
    id: 'float',
    label: 'Float mount',
    className: 'frame-float',
    paddingClassName: 'p-[3px] sm:p-[5px]',
  },
];