"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireMaster } from "@/lib/auth/dal";
import { hashPassword } from "@/lib/auth/password";
import { revalidateUserViews } from "@/lib/revalidate";
import { fieldErrors, readForm, type FormState } from "@/lib/form";
import {
  createUserSchema,
  deleteUserSchema,
  resetPasswordSchema,
  setBalanceSchema,
  updateUserSchema,
} from "@/lib/users/schema";

function activeMasterCount(): Promise<number> {
  return db.user.count({ where: { role: "MASTER", status: "ACTIVE" } });
}

export async function createUser(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireMaster();

  const raw = {
    ...readForm(formData, "loginId", "name", "password"),
    role: String(formData.get("role") ?? "USER"),
    grantedDays: String(formData.get("grantedDays") ?? "0"),
  };

  const parsed = createUserSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: raw };
  }

  const exists = await db.user.findUnique({
    where: { loginId: parsed.data.loginId },
    select: { id: true },
  });
  if (exists) {
    return { errors: { loginId: ["이미 사용 중인 아이디입니다."] }, values: raw };
  }

  const year = new Date().getUTCFullYear();
  await db.user.create({
    data: {
      loginId: parsed.data.loginId,
      name: parsed.data.name,
      passwordHash: await hashPassword(parsed.data.password),
      role: parsed.data.role,
      status: "ACTIVE",
      balances: {
        create: { year, grantedDays: parsed.data.grantedDays, adjustDays: 0 },
      },
    },
  });

  revalidateUserViews();
  return { ok: true, message: `${parsed.data.name} 계정을 생성했습니다.` };
}

export async function updateUser(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireMaster();

  const parsed = updateUserSchema.safeParse(
    readForm(formData, "userId", "name", "role", "status"),
  );
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  const target = await db.user.findUnique({ where: { id: parsed.data.userId } });
  if (!target) return { message: "사용자를 찾을 수 없습니다." };

  const losingMaster =
    target.role === "MASTER" &&
    target.status === "ACTIVE" &&
    (parsed.data.role !== "MASTER" || parsed.data.status !== "ACTIVE");
  if (losingMaster && (await activeMasterCount()) <= 1) {
    return { message: "활성 마스터가 최소 1명은 있어야 합니다." };
  }

  await db.user.update({
    where: { id: parsed.data.userId },
    data: {
      name: parsed.data.name,
      role: parsed.data.role,
      status: parsed.data.status,
    },
  });

  revalidateUserViews(parsed.data.userId);
  return { ok: true, message: "계정 정보를 저장했습니다." };
}

export async function resetPassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireMaster();

  const parsed = resetPasswordSchema.safeParse(
    readForm(formData, "userId", "newPassword"),
  );
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  await db.user.update({
    where: { id: parsed.data.userId },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });

  return { ok: true, message: "비밀번호를 초기화했습니다." };
}

/**
 * 계정 삭제(소프트 삭제). DB row·연차 신청 내역은 보존하고 status 만 DISABLED 로
 * 전환해 로그인·목록 노출을 차단한다.
 */
export async function deleteUser(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const master = await requireMaster();

  const parsed = deleteUserSchema.safeParse(readForm(formData, "userId"));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }
  const { userId } = parsed.data;

  if (userId === master.id) {
    return { message: "본인 계정은 삭제할 수 없습니다." };
  }

  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target) return { message: "사용자를 찾을 수 없습니다." };
  if (target.status === "DISABLED") {
    return { ok: true, message: "이미 삭제된 계정입니다." };
  }

  const losingMaster = target.role === "MASTER" && (await activeMasterCount()) <= 1;
  if (losingMaster) {
    return { message: "활성 마스터가 최소 1명은 있어야 합니다." };
  }

  await db.user.update({ where: { id: userId }, data: { status: "DISABLED" } });

  revalidateUserViews(userId);
  return { ok: true, message: "계정을 삭제했습니다. (신청 내역·연차 데이터는 보존됩니다)" };
}

export async function setBalance(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireMaster();

  const parsed = setBalanceSchema.safeParse({
    ...readForm(formData, "userId", "year", "grantedDays"),
    adjustDays: String(formData.get("adjustDays") ?? "0"),
  });
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  const { userId, year, grantedDays, adjustDays } = parsed.data;
  await db.leaveBalance.upsert({
    where: { userId_year: { userId, year } },
    create: { userId, year, grantedDays, adjustDays },
    update: { grantedDays, adjustDays },
  });

  revalidateUserViews(userId);
  return { ok: true, message: `${year}년 연차를 저장했습니다.` };
}

export async function approvePendingUser(formData: FormData): Promise<void> {
  await requireMaster();
  const { userId } = readForm(formData, "userId");
  if (!userId) return;

  await db.user.updateMany({
    where: { id: userId, status: "PENDING" },
    data: { status: "ACTIVE" },
  });

  revalidateUserViews();
  redirect(`/settings/${userId}`);
}
