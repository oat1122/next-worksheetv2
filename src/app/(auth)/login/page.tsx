import { redirect } from 'next/navigation';
import { env } from '@/lib/env';

/**
 * ไม่มีฟอร์ม login เอง — login เป็นของระบบเดิมทั้งหมด
 * ใครเข้า /login ตรง ๆ ให้เด้งไปหน้า login กลาง
 */
export default function LoginPage(): never {
  redirect(env.LOGIN_URL);
}
