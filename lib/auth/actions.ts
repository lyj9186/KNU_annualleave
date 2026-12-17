"use server";

import { redirect } from "next/navigation";
import { WELCOME_PARAM } from "@/lib/theme/season";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { createSessionCookie, destroySessionCookie } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { changePasswordSchema, loginSchema, signupSchema } from "@/lib/auth/schema";
import { fieldErrors, readForm, type FormState } from "@/lib/form";
import { DEFAULT_ANNUAL_DAYS } from "@/lib/leave";

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = readForm(formData, "loginId", "password", "next");
  const next = raw.next || "/main";

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      errors: fieldErrors(parsed.error),
      values: { loginId: raw.loginId },
    };
  }

  const user = await db.user.findUnique({
    where: { loginId: parsed.data.loginId },
  });

  const genericError: FormState = {
    message: "아이디 또는 비밀번호가 올바르지 않습니다.",
    values: { loginId: raw.loginId },
  };
  if (!user) return genericError;
  if (!(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return genericError;
  }

  if (user.status === "PENDING") {
    return {
      message: "마스터 승인 대기 중인 계정입니다. 승인 후 로그인할 수 있습니다.",
      values: { loginId: raw.loginId },
    };
  }
  if (user.status === "DISABLED") {
    return {
      message: "비활성화된 계정입니다. 관리자에게 문의하세요.",
      values: { loginId: raw.loginId },
    };
  }

  await createSessionCookie({
    sub: user.id,
    role: user.role,
    name: user.name,
    loginId: user.loginId,
  });

  const dest = next.startsWith("/") ? next : "/main";
  // 메인으로 가는 경우 시즌 인사 팝업 표시용 표식 (ChristmasPopup 이 읽고 지움)
  redirect(dest === "/main" ? `/main?${WELCOME_PARAM}=1` : dest);
}

export async function signup(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = readForm(
    formData,
    "loginId",
    "name",
    "password",
    "confirmPassword",
  );

  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      errors: fieldErrors(parsed.error),
      values: { loginId: raw.loginId, name: raw.name },
    };
  }

  const exists = await db.user.findUnique({
    where: { loginId: parsed.data.loginId },
    select: { id: true },
  });
  if (exists) {
    return {
      errors: { loginId: ["이미 사용 중인 아이디입니다."] },
      values: { loginId: raw.loginId, name: raw.name },
    };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const year = new Date().getUTCFullYear();

  await db.user.create({
    data: {
      loginId: parsed.data.loginId,
      name: parsed.data.name,
      passwordHash,
      role: "USER",
      status: "PENDING",
      balances: {
        create: { year, grantedDays: DEFAULT_ANNUAL_DAYS, adjustDays: 0 },
      },
    },
  });

  return {
    ok: true,
    message:
      "가입 신청이 완료되었습니다. 마스터가 계정을 승인하면 로그인할 수 있습니다.",
  };
}

export async function changePassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const parsed = changePasswordSchema.safeParse(
    readForm(formData, "currentPassword", "newPassword", "confirmPassword"),
  );
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  const record = await db.user.findUnique({ where: { id: user.id } });
  if (
    !record ||
    !(await verifyPassword(parsed.data.currentPassword, record.passwordHash))
  ) {
    return { errors: { currentPassword: ["현재 비밀번호가 올바르지 않습니다."] } };
  }

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });

  return { ok: true, message: "비밀번호를 변경했습니다." };
}

export async function logout(): Promise<void> {
  await destroySessionCookie();
  redirect("/login");
}
