// Drizzle schema — Worksheet v2
// ⚠️ DB เป็นของ Laravel/NestJS ร่วมกัน — ใช้ drizzle-kit แค่ introspect ห้าม push/migrate
// ตอนนี้มีเฉพาะตาราง auth ที่ต้องใช้ verify shared Sanctum token
// ตารางโดเมน worksheet จะเพิ่มภายหลัง (author migration ฝั่ง Laravel → pnpm db:introspect)

// auth / users
export * from './users';
export * from './personal-access-tokens';
