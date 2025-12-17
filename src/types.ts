export interface TextOutline {
  enabled: boolean;
  color?: string;
  width?: number;
}

export interface TextInfo {
  content: string;
  fontSize?: number;
  fontName?: string;
  color?: string;
  outline?: TextOutline;
}

export interface Transform {
  rotation?: number;    // degrees
  scaleX?: number;      // 1 = 100%
  scaleY?: number;      // 1 = 100%
  skewX?: number;       // degrees
  skewY?: number;       // degrees
}

export interface LayerInfo {
  name: string;
  type: 'layer' | 'group' | 'text';
  visible: boolean;
  opacity: number;
  blendMode: string;
  x: number;
  y: number;
  width: number;
  height: number;
  transform?: Transform;
  text?: TextInfo;
  children?: LayerInfo[];
}

export interface PsdJson {
  width: number;
  height: number;
  name: string;
  layers: LayerInfo[];
}
