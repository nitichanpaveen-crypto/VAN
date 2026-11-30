---
name: Overlap-check
description: Strictly verify zero unintended UI overlaps, clipping, z-index collisions, or rotated badge conflicts across desktop, mobile, and zoom states.
---

# Overlap-check — ตรวจสอบการซ้อนทับ การบัง และการตกขอบ UI ทุกขนาดจอ

ใช้สกิลนี้ทุกครั้งที่มีการเพิ่ม/ย้าย/ขยาย Badge, ป้ายสถานะ, Modal, Overlay, หรือปรับขนาด Playmat และมุมกล้องซูม

## 1. เช็กลิสต์การซ้อนทับบนการ์ดและช่องสนาม (`VC` / `RC`)
- **แถบสถานะด้านบนการ์ด vs ป้าย Action**:
  - ป้ายแถบบนขนาดเต็ม (`พฤกษามังกร`, `DRIVE +N`, `UnisonDress`) ต้องดัน `actionBadgeTopClass` (`ตี`, `บูสต์`, `Intercept`, `สลับ`) ขึ้นเหนือแถบสถานะ ไม่ให้ซ้อนทับตัวหนังสือกันเอง
  - ช่องไฟแนวตั้งระหว่างแถวหน้า (Front Row) และแถวหลัง (Back Row) รวมถึงระยะบน-ล่างของ `Opponent Half` และ `Player Half` ต้องเผื่อพื้นที่ให้แถบบนและแถบ `Power/Critical` ด้านล่างไม่ชนกัน
- **การ์ดคู่แข่งกลับหัว (`rotate-180`)**:
  - ตรวจสอบว่าเมื่อ Wrap ด้วย `rotate-180` แล้ว แถบ Power/Crit, แถบสถานะบน (`DRIVE +N`, `UnisonDress`, `พฤกษามังกร`), และข้อความไม่ได้ล้นไปทับอีกแถวหรือหลุดขอบ Playmat

## 2. เช็กลิสต์จังหวะซูม Drive / Damage Check
- **ไม่หลุดขอบจอซูม**: ตรวจค่า `checkZoomOriginRef` กับ `zoomScale` ให้ทั้งการ์ดที่เปิด Check, แถบ Ribbon ด้านบน/ล่าง และ **สัญลักษณ์ทริกเกอร์ที่ลอยชิดขอบด้านในข้างการ์ด** อยู่ในกรอบ Viewport ทั้งเดสก์ท็อป (`>=1024px`) และมือถือ (`360px–430px`)
- **ไม่บังปุ่มและแถบแสดงผล**: ตรวจ Floating Trigger Tabloid และ Attack Arrow (ซึ่งต้องซ่อนระหว่างซูม Check) ไม่ให้ทับหรือกระพริบใส่การ์ดที่กำลังซูมอยู่

## 3. เช็กลิสต์ HUD, Hand Drawer และ Modal
- **Hand Drawer Clearance**: ตรวจ `handClearancePx` ให้ขอบบนของแถบมือตอนพับไม่บัง `Damage Zone`, `Drop Zone` หรือปุ่มแถวล่างของ Playmat
- **Z-Index Hierarchy**: ลำดับชั้นต้องชัดเจน: พื้นหลังสนาม (`z-0`) < ช่องการ์ด/ยูนิต (`z-10..35`) < แถบสถานะ/ซูม Check (`z-40..50`) < Top Prompts & Blockers (`z-45..75`) < `FlightCard` (`z-80`) < `VS Screen` (`z-110`)
- **ห้ามบังพื้นที่โต้ตอบ**: เมื่อเปิดโหมดเลือกช่องบนสนาม (`pendingFieldRcCall`) ให้พับแถบมืออัตโนมัติและวาง Prompt ชิดด้านบนเพื่อไม่ให้บังช่อง Rear-guard ที่ต้องกด
