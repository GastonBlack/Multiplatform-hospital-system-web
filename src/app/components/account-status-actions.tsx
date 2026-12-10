"use client";

import type { AccountStatus } from "@/features/auth/types";
import type { AccountChange } from "@/features/users/types";
import { ConfirmAccountAction } from "./confirm-account-action";

export const accountChangeMessages: Record<AccountChange, string> = {
  suspend: "Account suspended.",
  deactivate: "Account deactivated.",
  reactivate: "Account reactivated.",
};

export function AccountStatusActions({
  name,
  status,
  canReactivate = true,
  onChange,
}: {
  name: string;
  status: AccountStatus;
  canReactivate?: boolean;
  onChange: (change: AccountChange) => Promise<void>;
}) {
  return (
    <>
      {status !== "Suspended" && (
        <ConfirmAccountAction
          label="Suspend account"
          description={`Suspend the account for ${name}? This ends their current sessions. If this is your account, another active administrator must reactivate it.`}
          destructive
          onConfirm={() => onChange("suspend")}
        />
      )}
      {status !== "Deactivated" && (
        <ConfirmAccountAction
          label="Deactivate account"
          description={`Deactivate the account for ${name}? This ends their current sessions and keeps their profile. If this is your account, another active administrator must reactivate it.`}
          destructive
          onConfirm={() => onChange("deactivate")}
        />
      )}
      {(status === "Suspended" || status === "Deactivated") && (
        canReactivate ? (
          <ConfirmAccountAction
            label="Reactivate account"
            description={`Restore account access for ${name}?`}
            onConfirm={() => onChange("reactivate")}
          />
        ) : (
          <p className="text-sm text-[#536078]">Reception must verify this patient’s identity before reactivation.</p>
        )
      )}
    </>
  );
}
