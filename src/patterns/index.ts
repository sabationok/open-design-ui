// @open_design/ui/patterns — ready screen compositions, shadcn-block style: each works out of the box and is
// built from exported parts, so an app finishes or recomposes it. Numbers and rules: docs/patterns/*.md.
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
export { AccountChooser, AccountRow, type AccountChooserProps, type AccountRowProps, type ChooserAccount } from './AccountChooser';
export {
  SettingsOverview,
  OverviewCard,
  OverviewRow,
  type SettingsOverviewProps,
  type OverviewCardProps,
  type OverviewRowProps,
} from './SettingsOverview';
export { FormCard, DangerZone, type FormCardProps, type FormCardTone, type DangerZoneProps } from './FormCard';
export { RowActions, type RowActionsProps, type RowAction } from './RowActions';
export { ErrorScreen, type ErrorScreenProps } from './ErrorScreen';
