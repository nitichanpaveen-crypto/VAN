---
name: impeccable
description: High-craft frontend engineering, anti-slop UI discipline, flicker-free image rendering, and GPU compositor hygiene for this Cardfight!! Vanguard simulator.
---

# Impeccable — มาตรฐานงานโค้ดและการเรนเดอร์ระดับ Production

ใช้สกิลนี้ทุกครั้งเมื่อสร้าง แก้ไข หรือปรับปรุง UI, Component, CSS, Animation และระบบโหลดภาพในโปรเจกต์

## 1. วินัยการเรนเดอร์ภาพและป้องกันภาพกระพริบ (Zero-Flicker Rendering)
- **Synchronous Image Paint**: ทุกแท็ก `<img>` ในสนามรบ (การ์ดบนบอร์ด, หน้าหลังการ์ด, ไอคอนทริกเกอร์, Playmat, การ์ดบิน `FlightCard`, `DamageZoneStack`, `TriggerZoneSlot`) ต้องใช้ `loading="eager"` และ `decoding="sync"` คู่กับระบบ Preload (`src/utils/cardImage.ts`) เพื่อไม่ให้เบราว์เซอร์วาดเฟรมเปล่าก่อนภาพขึ้น
- **Failed-URL Guard**: URL ภาพที่โหลดไม่สำเร็จต้องถูกจดจำในแคช (`markImageUrlFailed`) เพื่อไม่ให้ Component ยิงโหลดซ้ำและกระพริบ Error ทุกครั้งที่ Mount ใหม่
- **Stable React Keys**: ห้ามใช้ `key={idx}` หรือ `key={`${card.id}-${idx}`}` กับลิสต์ที่ตำแหน่งเลื่อนได้เมื่อเพิ่ม/ลดการ์ด (เช่น การ์ดบนมือ) — ให้ใช้คีย์ที่ผูกกับตัวตนหรือ Copy Counter (`${card.id}#${copyIndex}`) เพื่อไม่ให้ React ถอดและใส่ DOM/ภาพใหม่ทั้งแถว

## 2. สุขอนามัยของ GPU Compositor & Texture Memory
- **Single Zoom Layer Promotion**: ให้มี Layer ที่โปรโมต GPU (`willChange: 'transform'`) เพียงชั้นหลักสำหรับกล้องซูม (`Layer 2`) และต้องใช้รูปฟังก์ชัน Transform ชนิดเดียวกันทั้งตอนซูมเข้าและซูมออก (เช่น `scale(2.5) translateZ(0)` ⇄ `scale(1) translateZ(0)`) ห้ามสลับ 2D กับ 3D
- **ไม่เกินขีดจำกัด 4096px Texture**: ความกว้างหลังคูณซูม (`logicalWidth * zoomScale`) ต้องน้อยกว่า `4096px` เสมอ (เช่น `1560 * 2.5 = 3900px`) เพื่อป้องกัน Chromium/GPU ทิ้ง Tile Cache จนภาพติดๆ ดับๆ หรือจอดำชั่วขณะ
- **ห้ามซ้อน Layer บนการ์ดปกติ**: การ์ดสถานะ Stand (`.card-pose-stand`) ต้องเป็น `transform: none` และพื้นหลังสนาม (`DearDaysArenaBackground`) ไม่ควรใส่ `translateZ(0)` ซ้ำซ้อนข้างใน Container ที่ซูมอยู่แล้ว

## 3. วินัยโค้ดและการตรวจรับงาน (Craft & Verification)
- **ขอบเขตแม่นยำ**: แก้เฉพาะไฟล์และจุดที่เกี่ยวข้อง ห้ามแก้หน้าจอที่ผู้ใช้ยืนยันแล้ว (เช่น `Lobby.tsx`) เว้นแต่ได้รับคำสั่งโดยตรง
- **ห้ามใส่ของเกินคำขอ**: ห้ามเพิ่ม Telemetry, Log Debug บน UI, Placeholder ปลอม หรือวิดเจ็ต AI ที่ผู้ใช้ไม่ได้สั่ง
- **ตรวจสอบครบทุกครั้ง**: หลังแก้ไขต้องผ่าน `npm run lint` (`tsc --noEmit`), `npm run build` (`compile_applet`), และ `npx tsx test/rules.test.ts` เสมอ
