export type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  presentation?: "alert" | "sheet";
  onConfirm: () => void;
  onDismiss: () => void;
};
