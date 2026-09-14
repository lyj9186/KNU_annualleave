import { requireUser } from "@/lib/auth/dal";
import { Card, CardBody, CardHeader } from "@/components/ui";
import { ChangePasswordForm } from "./change-password-form";

export default async function AccountPage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-bold text-title">내 계정</h1>

      <Card className="max-w-md">
        <CardHeader
          title="비밀번호 변경"
          description={`${user.name} · ${user.loginId}`}
        />
        <CardBody>
          <ChangePasswordForm />
        </CardBody>
      </Card>
    </div>
  );
}
