export const deleteConfirmation = "SUPPRIMER";

export type DeleteAccountValues = {
  password: string;
  confirm: string;
};

export type DeleteAccountErrors = Partial<
  Record<keyof DeleteAccountValues, string>
>;

export function validateDeleteAccount(
  values: DeleteAccountValues,
  requirePassword: boolean,
): DeleteAccountErrors {
  const errors: DeleteAccountErrors = {};
  if (requirePassword && values.password.length === 0) {
    errors.password = "Saisissez votre mot de passe.";
  }
  if (values.confirm.trim() !== deleteConfirmation) {
    errors.confirm = `Saisissez "${deleteConfirmation}" pour confirmer.`;
  }
  return errors;
}
