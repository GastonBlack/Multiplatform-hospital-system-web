"use client";

import { useState } from "react";
import { ConfirmAccountAction } from "@/app/components/confirm-account-action";
import { removeAvailability } from "./actions";

export function RemovePeriod({ date, id, range }: { date: string; id: string; range: string }) {
  const [error, setError] = useState<string>();
  return (
    <>
      <ConfirmAccountAction label="Remove period" description={"Remove availability for " + range + "?"} destructive onConfirm={async () => {
        setError(undefined);
        try {
          setError((await removeAvailability(date, id)).error);
        } catch {
          setError("Unable to remove this period. Please try again.");
        }
      }} />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </>
  );
}
