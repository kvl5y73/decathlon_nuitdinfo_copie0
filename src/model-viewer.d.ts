import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { ModelViewerElement } from '@google/model-viewer';
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<HTMLAttributes<ModelViewerElement>, ModelViewerElement> & {
        src: string; alt?: string; loading?: string;
        'camera-controls'?: boolean; 'disable-zoom'?: boolean; 'disable-pan'?: boolean;
        'touch-action'?: string; 'interaction-prompt'?: string;
        'camera-orbit'?: string; 'min-camera-orbit'?: string; 'max-camera-orbit'?: string;
        'shadow-intensity'?: string; 'shadow-softness'?: string; exposure?: string; 'field-of-view'?: string;
      };
    }
  }
}
