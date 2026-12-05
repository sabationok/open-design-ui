// @open_design/ui/patterns — ready screen compositions, shadcn-block style: each works out of the box and is
// built from exported parts, so an app finishes or recomposes it. Grouped by module (auth, forms, settings, states);
// only what repeats across apps, never one product's screen. Numbers and rules: docs/patterns/*.md.
export {
  AuthScreen,
  AuthCard,
  AuthActions,
  AuthDivider,
  ProviderButtons,
  AuthFooterLine,
  AuthLink,
  type AuthScreenProps,
  type AuthCardProps,
  type AuthProvider,
} from './auth/AuthLayout';
export { SignInForm, type SignInFormProps, type SignInValues, type SignInLabels } from './auth/SignInForm';
export { VerifyCodeForm, type VerifyCodeFormProps, type VerifyCodeLabels } from './auth/VerifyCodeForm';
export {
  SettingsOverview,
  OverviewCard,
  OverviewRow,
  type SettingsOverviewProps,
  type OverviewCardProps,
  type OverviewRowProps,
} from './settings/SettingsOverview';
export { FormCard, DangerZone, type FormCardProps, type DangerZoneProps } from './forms/FormCard';
export { ErrorScreen, type ErrorScreenProps } from './states/ErrorScreen';
