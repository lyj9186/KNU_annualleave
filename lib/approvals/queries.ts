import "server-only";

import { cache } from "react";
import { db } from "@/lib/db";
import type { LeaveStatus, LeaveType } from "@/lib/leave/types";
import {
  requestSelect,
  toRequestRow,
  type RequestRow,
} from "@/lib/leave/request";

export const APPROVALS_PAGE_SIZE = 20;

/** 승인 페이지: 상태/종류 필터 + 페이지네이션 */
export async function getRequestsForApproval(filter: {
  status?: LeaveStatus;
  type?: LeaveType;
  page?: number;
}): Promise<{ rows: RequestRow[]; total: number }> {
  const page = Math.max(1, filter.page ?? 1);
  const where = { status: filter.status, type: filter.type };

  const [rows, total] = await Promise.all([
    db.leaveRequest.findMany({
      where,
      select: requestSelect,
      orderBy:
        filter.status === "PENDING"
          ? [{ startDate: "asc" }]
          : [{ decidedAt: "desc" }, { createdAt: "desc" }],
      take: APPROVALS_PAGE_SIZE,
      skip: (page - 1) * APPROVALS_PAGE_SIZE,
    }),
    db.leaveRequest.count({ where }),
  ]);
  return { rows: rows.map(toRequestRow), total };
}

/** 상태별 건수 (탭 배지) */
export async function getRequestCounts(): Promise<Record<LeaveStatus, number>> {
  const grouped = await db.leaveRequest.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const base: Record<LeaveStatus, number> = {
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    CANCELLED: 0,
  };
  for (const g of grouped) base[g.status] = g._count._all;
  return base;
}

/** 승인 대기(PENDING) 신청 건수 — 팀장/마스터 알람용. 렌더 1회당 1번만 조회. */
export const getPendingApprovalCount = cache(async (): Promise<number> => {
  return db.leaveRequest.count({ where: { status: "PENDING" } });
});
