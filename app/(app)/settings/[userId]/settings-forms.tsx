"use client";

import { useActionState } from "react";
import {
  deleteUser,
  resetPassword,
  setBalance,
  updateUser,
} from "@/lib/users/actions";
import {
  Field,
  Input,
  Select,
  FormMessage,
  SubmitButton,
} from "@/components/ui";
import {
  ROLE_LABELS,
  ROLE_OPTIONS,
  USER_STATUS_LABELS,
  USER_STATUS_OPTIONS,
} from "@/lib/leave";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

export function UserEditForm({
  userId,
  name,
  role,
  status,
}: {
  userId: string;
  name: string;
  role: string;
  status: string;
}) {
  const [state, action] = useActionState(updateUser, initial);
  return (
    <form action={action} className="space-y-3">
      {state.message ? (
        <FormMessage ok={state.ok}>{state.message}</FormMessage>
      ) : null}
      <input type="hidden" name="userId" value={userId} />
      <Field label="이름" htmlFor="e-name" error={state.errors?.name}>
        <Input id="e-name" name="name" defaultValue={name} required />
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="역할" htmlFor="e-role" error={state.errors?.role}>
          <Select id="e-role" name="role" defaultValue={role}>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="상태" htmlFor="e-status" error={state.errors?.status}>
          <Select id="e-status" name="status" defaultValue={status}>
            {USER_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {USER_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <SubmitButton pendingText="저장 중…">저장</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ userId }: { userId: string }) {
  const [state, action] = useActionState(resetPassword, initial);
  return (
    <form action={action} className="space-y-3">
      {state.message ? (
        <FormMessage ok={state.ok}>{state.message}</FormMessage>
      ) : null}
      <input type="hidden" name="userId" value={userId} />
      <Field
        label="새 비밀번호"
        htmlFor="r-pw"
        error={state.errors?.newPassword}
        hint="4자 이상 · 사용자에게 직접 전달하세요"
      >
        <Input id="r-pw" name="newPassword" type="text" required />
      </Field>
      <SubmitButton pendingText="변경 중…" variant="secondary">
        비밀번호 초기화
      </SubmitButton>
    </form>
  );
}

export function DeleteUserForm({
  userId,
  isSelf,
}: {
  userId: string;
  isSelf: boolean;
}) {
  const [state, action] = useActionState(deleteUser, initial);
  return (
    <form
      action={action}
      className="space-y-3"
      onSubmit={(e) => {
        if (!window.confirm("이 계정을 삭제하시겠습니까? 로그인이 차단되고 목록에서 숨겨집니다.")) {
          e.preventDefault();
        }
      }}
    >
      {state.message ? (
        <FormMessage ok={state.ok}>{state.message}</FormMessage>
      ) : null}
      <input type="hidden" name="userId" value={userId} />
      <p className="text-xs text-muted">
        삭제해도 신청 내역·연차 데이터는 보존됩니다. 로그인과 목록 노출만 차단되며,
        상태를 다시 &ldquo;활성&rdquo;으로 바꾸면 복구할 수 있습니다.
      </p>
      <SubmitButton pendingText="삭제 중…" variant="danger" disabled={isSelf}>
        계정 삭제
      </SubmitButton>
      {isSelf ? (
        <p className="text-xs text-faint">본인 계정은 삭제할 수 없습니다.</p>
      ) : null}
    </form>
  );
}

export function BalanceForm({
  userId,
  year,
  grantedDays,
  adjustDays,
}: {
  userId: string;
  year: number;
  grantedDays: number;
  adjustDays: number;
}) {
  const [state, action] = useActionState(setBalance, initial);
  const years = [year - 1, year, year + 1];
  return (
    <form action={action} className="space-y-3">
      {state.message ? (
        <FormMessage ok={state.ok}>{state.message}</FormMessage>
      ) : null}
      <input type="hidden" name="userId" value={userId} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="연도" htmlFor="b-year" error={state.errors?.year}>
          <Select id="b-year" name="year" defaultValue={String(year)}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}년
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="가용연차"
          htmlFor="b-granted"
          error={state.errors?.grantedDays}
        >
          <Input
            id="b-granted"
            name="grantedDays"
            type="number"
            step="0.5"
            min="0"
            defaultValue={grantedDays}
            required
          />
        </Field>
        <Field
          label="사용 조정"
          htmlFor="b-adjust"
          error={state.errors?.adjustDays}
          hint="+/- 수동 가감"
        >
          <Input
            id="b-adjust"
            name="adjustDays"
            type="number"
            step="0.5"
            defaultValue={adjustDays}
            required
          />
        </Field>
      </div>
      <p className="text-xs text-muted">
        사용연차 = 승인된 연차·반차 합계 + 사용 조정. 잔여연차 = 가용연차 − 사용연차.
      </p>
      <SubmitButton pendingText="저장 중…">연차 저장</SubmitButton>
    </form>
  );
}
