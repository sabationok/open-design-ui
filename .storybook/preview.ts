import type { Decorator, Preview } from '@storybook/react-vite';
import './tailwind.css';

// Density, scale and font size are set by a project on <html> (see theme.css). The toolbar writes the same
// attributes; a default value writes nothing, the way an app without attributes renders.
const AXES = [
  { global: 'density', attr: 'data-density', fallback: 'default' },
  { global: 'densityPhone', attr: 'data-density-phone', fallback: 'comfortable' },
  { global: 'scale', attr: 'data-scale', fallback: '1' },
  { global: 'font', attr: 'data-font', fallback: 'default' },
] as const;

const withAxes: Decorator = (Story, context) => {
  const root = document.documentElement;
  for (const { global, attr, fallback } of AXES) {
    const value = context.globals[global] as string | undefined;
    if (value && value !== fallback) root.setAttribute(attr, value);
    else root.removeAttribute(attr);
  }
  return Story();
};

const preview: Preview = {
  globalTypes: {
    density: {
      description: 'Density (desktop)',
      toolbar: { title: 'Density', icon: 'component', items: ['compact', 'default', 'comfortable'], dynamicTitle: true },
    },
    densityPhone: {
      description: 'Density on phones (below 640px)',
      toolbar: { title: 'Density phone', icon: 'mobile', items: ['default', 'comfortable'], dynamicTitle: true },
    },
    scale: {
      description: 'Scale of every component size',
      toolbar: { title: 'Scale', icon: 'zoom', items: ['0.875', '1', '1.125', '1.25'], dynamicTitle: true },
    },
    font: {
      description: 'Font size (text only)',
      toolbar: { title: 'Font', icon: 'paragraph', items: ['small', 'default', 'large'], dynamicTitle: true },
    },
  },
  initialGlobals: { density: 'default', densityPhone: 'comfortable', scale: '1', font: 'default' },
  decorators: [withAxes],
  parameters: {
    // Patterns are checked at both widths: below 640px the lib applies the phone density preset (`densityPhone`, sheets).
    viewport: {
      options: {
        phone: { name: 'Phone 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        tablet: { name: 'Tablet 768', styles: { width: '768px', height: '1024px' }, type: 'tablet' },
        desktop: { name: 'Desktop 1280', styles: { width: '1280px', height: '800px' }, type: 'desktop' },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
