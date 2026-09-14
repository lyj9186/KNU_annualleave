"use client";

import { useActionState } from "react";
import { changePassword } from "@/lib/auth/actions";
import { Field, Input, FormMessage, SubmitButton } from "@/components/ui";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePassword, initial);
  return (
    <form action={action} className="space-y-3">
      {state.message ? (
        <FormMessage ok={state.ok}>{state.message}</FormMessage>
      ) : null}
      <Field
        label="현재 비밀번호"
        htmlFor="cp-current"
        error={state.errors?.currentPassword}
      >
        <Input id="cp-current" name="currentPassword" type="password" required />
      </Field>
      <Field
        label="새 비밀번호"
        htmlFor="cp-new"
        error={state.errors?.newPassword}
        hint="4자 이상"
      >
        <Input id="cp-new" name="newPassword" type="password" required />
      </Field>
      <Field
        label="새 비밀번호 확인"
        htmlFor="cp-confirm"
        error={state.errors?.confirmPassword}
      >
        <Input id="cp-confirm" name="confirmPassword" type="password" required />
      </Field>
      <SubmitButton pendingText="변경 중…">비밀번호 변경</SubmitButton>
    </form>
  );
}
