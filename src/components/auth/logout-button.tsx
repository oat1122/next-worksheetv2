'use client';

import { LogOut } from 'lucide-react';
// import ตรงจาก actions (ไม่ผ่าน barrel) เพื่อไม่ดึง server-only เข้า client bundle
import { logoutAction } from '@/server/auth/actions';
import { Button } from '@/components/ui/button';

/** ปุ่มออกจากระบบ — ผูกกับ Server Action `logoutAction` ผ่าน form action */
export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="ghost" size="sm">
        <LogOut />
        ออกจากระบบ
      </Button>
    </form>
  );
}
