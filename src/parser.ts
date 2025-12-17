import { readPsd, Layer, Psd } from 'ag-psd';
import { LayerInfo, PsdJson, TextInfo, TextOutline, Transform } from './types';

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

function round(value: number, decimals: number = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function extractTransform(matrix?: number[]): Transform | undefined {
  // Transform matrix: [a, b, c, d, tx, ty]
  // | a  c  tx |
  // | b  d  ty |
  // | 0  0  1  |
  if (!matrix || matrix.length < 4) return undefined;

  const [a, b, c, d] = matrix;

  // Extract scale
  const scaleX = Math.sqrt(a * a + b * b);
  const scaleY = Math.sqrt(c * c + d * d);

  // Extract rotation (in degrees)
  const rotation = Math.atan2(b, a) * (180 / Math.PI);

  // Extract skew (in degrees)
  const skewX = Math.atan2(d, c) * (180 / Math.PI) - 90;
  const skewY = rotation;

  const transform: Transform = {};

  // Only include non-default values
  if (Math.abs(rotation) > 0.01) {
    transform.rotation = round(rotation);
  }
  if (Math.abs(scaleX - 1) > 0.001) {
    transform.scaleX = round(scaleX, 4);
  }
  if (Math.abs(scaleY - 1) > 0.001) {
    transform.scaleY = round(scaleY, 4);
  }
  if (Math.abs(skewX) > 0.01 && Math.abs(skewX - rotation) > 0.01) {
    transform.skewX = round(skewX);
  }

  // Return undefined if no transform applied (all default values)
  if (Object.keys(transform).length === 0) return undefined;

  return transform;
}

function parseTextOutline(style: any): TextOutline | undefined {
  if (!style?.strokeFlag) return undefined;

  let strokeColor: string | undefined;
  if (style.strokeColor) {
    const c = style.strokeColor;
    if ('r' in c && 'g' in c && 'b' in c) {
      strokeColor = rgbToHex(c.r, c.g, c.b);
    }
  }

  return {
    enabled: style.strokeFlag === true,
    color: strokeColor,
    width: style.outlineWidth,
  };
}

function parseTextInfo(layer: Layer): TextInfo | undefined {
  if (!layer.text) return undefined;

  const textData = layer.text;
  const style = textData.style;

  let color: string | undefined;
  if (style?.fillColor) {
    const c = style.fillColor;
    if ('r' in c && 'g' in c && 'b' in c) {
      color = rgbToHex(c.r, c.g, c.b);
    }
  }

  const outline = parseTextOutline(style);

  return {
    content: textData.text || '',
    fontSize: style?.fontSize,
    fontName: style?.font?.name,
    color,
    ...(outline && { outline }),
  };
}

function parseLayer(layer: Layer): LayerInfo {
  const hasChildren = 'children' in layer && Array.isArray(layer.children);
  const hasText = 'text' in layer && layer.text;

  let type: LayerInfo['type'] = 'layer';
  if (hasChildren) {
    type = 'group';
  } else if (hasText) {
    type = 'text';
  }

  // Extract transform from text layer
  const transform = hasText && layer.text?.transform
    ? extractTransform(layer.text.transform)
    : undefined;

  const info: LayerInfo = {
    name: layer.name || 'Unnamed',
    type,
    visible: !layer.hidden,
    opacity: layer.opacity ?? 1,
    blendMode: layer.blendMode || 'normal',
    x: layer.left ?? 0,
    y: layer.top ?? 0,
    width: (layer.right ?? 0) - (layer.left ?? 0),
    height: (layer.bottom ?? 0) - (layer.top ?? 0),
    ...(transform && { transform }),
  };

  if (hasText) {
    info.text = parseTextInfo(layer);
  }

  if (hasChildren && layer.children) {
    info.children = layer.children.map(parseLayer);
  }

  return info;
}

export function parsePsd(buffer: Buffer): PsdJson {
  const psd = readPsd(buffer, {
    skipLayerImageData: true,
    skipCompositeImageData: true,
    skipThumbnail: true,
  });

  const fileName = 'document';

  return {
    width: psd.width,
    height: psd.height,
    name: fileName,
    layers: psd.children ? psd.children.map(parseLayer) : [],
  };
}
