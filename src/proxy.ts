import { NextResponse, type NextRequest } from 'next/server';
import {
  AUTH_COOKIE_NAME,
  getRawLoginUrl,
  isDevAuthBypass,
  slidingAuthCookie,
} from '@/lib/auth-shared';

/**
 * Gate auth เบื้องต้นก่อนเข้าโซนที่ต้อง login
 * (Next 16 เปลี่ยนชื่อ convention จาก middleware → proxy)
 * - ที่นี่แค่เช็คว่ามี cookie token ไหม ถ้าไม่มี → เด้งไป login กลาง (optimistic check)
 * - การตรวจ token จริง (ผ่าน Drizzle) ทำในชั้น app ด้วย requireUser() / getCurrentUser()
 *   proxy ตั้งใจไว้ทำเช็คแบบเบา ๆ เท่านั้น ไม่ควรใช้เป็น session/authorization เต็มรูปแบบ
 * ⚠️ import ได้แค่ @/lib/auth-shared (raw process.env) — เก็บให้เบา ห้ามแตะ DB/t3-env
 */
export function proxy(req: NextRequest) {
  // devmode: ข้ามด่านทั้งหมด (กัน prod ด้วย NODE_ENV ใน isDevAuthBypass)
  if (isDevAuthBypass()) {
    return NextResponse.next();
  }
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    // ใช้แหล่ง LOGIN_URL เดียวกับ server (ไม่ redirect ไป '/login' ที่จะ redirect ซ้ำอีกที)
    return NextResponse.redirect(new URL(getRawLoginUrl(), req.url));
  }
  // sliding session: ต่ออายุ shared cookie ทุกครั้งที่ user active บนแอปนี้
  // → active อยู่ก็ไม่หลุด login. re-set ค่าเดิม + max-age ใหม่
  // • prod เท่านั้น: dev cookie เป็น host-only บน localhost — อย่าทับด้วย domain .izasskobibe.com;
  //   dev ที่เปิด bypass ก็ return ไปแล้วด้านบน
  // • proxy ไม่ verify token (Edge, ไม่มี DB) — ถ้า token ตายจริง ชั้น app (requireUser) ปฏิเสธเองอยู่แล้ว
  const res = NextResponse.next();
  if (process.env.NODE_ENV === 'production') {
    res.cookies.set(slidingAuthCookie(token));
  }
  return res;
}

export const config = {
  // ตอนนี้ยังไม่มีหน้า app ของ worksheet — proxy จึงยังไม่ gate route ไหน
  // เพิ่ม path ที่ต้อง login ตรงนี้เมื่อสร้างหน้าจริง (เช่น '/dashboard/:path*', '/worksheets/:path*')
  matcher: [],
};
