/**
 * The look of the whole app: tokens, default props and variants of the Mantine components.
 * Red ("danger") means danger and nothing else.
 */
import { CarouselSlide, Carousel } from '@mantine/carousel';
import {
  Accordion,
  ActionIcon,
  Alert,
  Anchor,
  Badge,
  Button,
  Chip,
  createTheme,
  defaultVariantColorsResolver,
  Drawer,
  Input,
  List,
  Paper,
  Progress,
  RadioGroup,
  SegmentedControl,
  Select,
  Switch,
  type CSSVariablesResolver,
  type MantineColorsTuple,
  type VariantColorsResolver,
} from '@mantine/core';
import classes from './theme.module.css';

const LIGHT = 6;
const DARK = 3;
/** Shade 6 is the light mode colour and shade 3 the dark mode colour. */
const accent: MantineColorsTuple = [
  '#f3f1ff',
  '#e3deff',
  '#c5bbff',
  '#a797ff',
  '#8a75fb',
  '#7157f8',
  '#5b3df5',
  '#4a2ed8',
  '#3b24ad',
  '#29244a',
];
const danger: MantineColorsTuple = [
  '#fff3ef',
  '#ffe3db',
  '#ffbfae',
  '#ff7a5c',
  '#f75c39',
  '#e53d17',
  '#cf2a08',
  '#ab2206',
  '#851b06',
  '#3b1810',
];

const PILL = '999px';
const TOUCH = 'var(--gs-touch)';

const variantColorResolver: VariantColorsResolver = (input) => {
  const base = defaultVariantColorsResolver(input);
  const color = input.color ?? input.theme.primaryColor;
  if (color !== 'accent' && color !== 'danger') return base;
  // Mantine picks the text colour from the light shade only. These follow the colour scheme.
  if (input.variant === 'filled') return { ...base, color: `var(--gs-on-${color})` };
  if (input.variant === 'light')
    return {
      ...base,
      background: `var(--gs-${color}-soft)`,
      hover: `var(--gs-${color}-soft)`,
      color: 'var(--mantine-color-text)',
    };
  return base;
};

export const theme = createTheme({
  colors: { accent, danger },
  primaryColor: 'accent',
  primaryShade: { light: LIGHT, dark: DARK },
  white: '#ffffff',
  black: '#0b0c0e',
  fontFamily: '"Geist Variable", "Helvetica Neue", Arial, sans-serif',
  headings: {
    fontFamily: '"Geist Variable", "Helvetica Neue", Arial, sans-serif',
    fontWeight: '600',
    textWrap: 'balance',
    sizes: {
      h1: { fontSize: '1.75rem', lineHeight: '1.12' },
      h2: { fontSize: '1.375rem', lineHeight: '1.12' },
      h3: { fontSize: '1.125rem', lineHeight: '1.2' },
      h4: { fontSize: '1rem', lineHeight: '1.25' },
    },
  },
  fontSizes: { xs: '0.8125rem', sm: '0.875rem', md: '1rem', lg: '1.0625rem', xl: '1.125rem' },
  lineHeights: { xs: '1.3', sm: '1.35', md: '1.45', lg: '1.45', xl: '1.45' },
  spacing: { xs: '0.375rem', sm: '0.625rem', md: '0.875rem', lg: '1.125rem', xl: '1.625rem' },
  radius: { xs: '8px', sm: '12px', md: '16px', lg: '20px', xl: '24px' },
  defaultRadius: 'lg',
  cursorType: 'pointer',
  respectReducedMotion: true,
  variantColorResolver,
  components: {
    Button: Button.extend({
      defaultProps: { size: 'lg', radius: PILL, variant: 'default' },
      classNames: { root: classes.button, label: classes.buttonLabel },
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: { size: TOUCH, radius: PILL, variant: 'default' },
      classNames: { root: classes.actionIcon },
    }),
    Paper: Paper.extend({ classNames: { root: classes.surface } }),
    Alert: Alert.extend({
      defaultProps: { variant: 'default', p: 'md' },
      classNames: {
        root: classes.alert,
        title: classes.alertTitle,
        message: classes.alertMessage,
        closeButton: classes.close,
      },
    }),
    Badge: Badge.extend({
      defaultProps: { size: 'lg', variant: 'light', radius: PILL },
      classNames: { root: classes.badge },
    }),
    Anchor: Anchor.extend({ defaultProps: { underline: 'always', inherit: true } }),
    Accordion: Accordion.extend({
      defaultProps: { chevronPosition: 'right', variant: 'default' },
      classNames: { item: classes.accordionItem, control: classes.accordionControl, content: classes.accordionContent },
    }),
    Chip: Chip.extend({
      defaultProps: { size: 'md', variant: 'outline' },
      vars: () => ({ root: { '--chip-size': TOUCH } }),
    }),
    SegmentedControl: SegmentedControl.extend({
      defaultProps: { radius: PILL },
      classNames: { root: classes.segmented, label: classes.segmentedLabel, indicator: classes.segmentedIndicator },
    }),
    Select: Select.extend({ defaultProps: { size: 'lg', allowDeselect: false, checkIconPosition: 'right' } }),
    Input: Input.extend({ classNames: { input: classes.input } }),
    RadioGroup: RadioGroup.extend({ classNames: { label: classes.groupLabel } }),
    Switch: Switch.extend({
      defaultProps: { size: 'md', labelPosition: 'left' },
      classNames: { body: classes.switchBody, labelWrapper: classes.switchLabel, track: classes.switchTrack },
    }),
    // A sheet that rises from the bottom, one column wide like the rest of the app.
    Drawer: Drawer.extend({
      defaultProps: { position: 'bottom', size: 'auto', padding: 'lg' },
      classNames: {
        content: classes.sheet,
        header: classes.sheetHeader,
        title: classes.sheetTitle,
        close: classes.close,
        inner: classes.sheetInner,
      },
    }),
    List: List.extend({ defaultProps: { spacing: 'xs' } }),
    Progress: Progress.extend({ defaultProps: { size: 'sm' } }),
    Carousel: Carousel.extend({
      defaultProps: { emblaOptions: { align: 'start' }, controlSize: TOUCH },
      classNames: { control: classes.carouselControl },
    }),
    CarouselSlide: CarouselSlide.extend({}),
  },
});

/** Surfaces and text of both colour schemes. Components read them as Mantine variables or as --gs-*. */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {
    '--gs-column': '480px',
    '--gs-touch': '2.75rem',
    '--gs-on-media': '#ffffff',
    '--gs-media-scrim': 'rgba(0, 0, 0, 0.7)',
  },
  light: {
    '--mantine-color-body': '#eceef1',
    '--mantine-color-text': '#0b0c0e',
    '--mantine-color-dimmed': '#59606c',
    '--mantine-color-placeholder': '#59606c',
    '--mantine-color-default': '#ffffff',
    '--mantine-color-default-hover': '#f6f7f9',
    '--mantine-color-default-color': '#0b0c0e',
    '--mantine-color-default-border': '#d2d6dd',
    '--mantine-color-disabled': '#d2d6dd',
    '--mantine-color-disabled-color': '#59606c',
    '--mantine-color-error': 'var(--mantine-color-danger-6)',
    '--mantine-color-anchor': 'var(--mantine-color-accent-6)',
    // One shade darker than the fill, to be readable on --gs-danger-soft.
    '--mantine-color-danger-text': 'var(--mantine-color-danger-7)',
    '--mantine-color-accent-text': 'var(--mantine-color-accent-6)',
    '--gs-on-accent': '#ffffff',
    '--gs-on-danger': '#ffffff',
    '--gs-accent-soft': 'var(--mantine-color-accent-1)',
    '--gs-danger-soft': 'var(--mantine-color-danger-1)',
  },
  dark: {
    '--mantine-color-body': '#0c0d10',
    '--mantine-color-text': '#f3f4f6',
    '--mantine-color-dimmed': '#a3a9b5',
    '--mantine-color-placeholder': '#a3a9b5',
    '--mantine-color-default': '#181a1f',
    '--mantine-color-default-hover': '#1f2228',
    '--mantine-color-default-color': '#f3f4f6',
    '--mantine-color-default-border': '#2e323a',
    '--mantine-color-disabled': '#2e323a',
    '--mantine-color-disabled-color': '#a3a9b5',
    '--mantine-color-error': 'var(--mantine-color-danger-3)',
    '--mantine-color-anchor': 'var(--mantine-color-accent-3)',
    '--mantine-color-danger-text': 'var(--mantine-color-danger-3)',
    '--mantine-color-accent-text': 'var(--mantine-color-accent-3)',
    '--gs-on-accent': '#0b0c0e',
    '--gs-on-danger': '#0b0c0e',
    '--gs-accent-soft': 'var(--mantine-color-accent-9)',
    '--gs-danger-soft': 'var(--mantine-color-danger-9)',
  },
});
