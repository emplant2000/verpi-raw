export type PaymentDTO = {
  identifier: string;
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
  direction: "user_to_app" | "app_to_user";
  network: "Pi Network" | "Pi Testnet";
  status: {
    developer_approved: boolean;
    transaction_verified: boolean;
    developer_completed: boolean;
    cancelled: boolean;
    user_cancelled: boolean;
  };
  transaction: null | {
    txid: string;
    verified: boolean;
  };
};

export type PiSdk = {
  init(config: { version: string; sandbox: boolean }): void;
  authenticate(
    scopes: string[],
    onIncompletePaymentFound: (payment: PaymentDTO) => void,
  ): Promise<{
    accessToken: string;
    user: { username?: string };
  }>;
  createPayment(
    payment: {
      amount: number;
      memo: string;
      metadata: Record<string, string>;
    },
    callbacks: {
      onReadyForServerApproval: (paymentId: string) => void | Promise<void>;
      onReadyForServerCompletion: (paymentId: string, txid: string) => void | Promise<void>;
      onCancel: (paymentId: string) => void;
      onError: (error: Error, payment?: PaymentDTO) => void;
    },
  ): void;
};
