---
name: Taste-Skill
description: Enforce authentic Cardfight!! Vanguard Dear Days visual taste, contrast legibility, typographic discipline, and responsive polish.
---

# Taste-Skill — รสนิยมงานภาพ สัดส่วน และประสบการณ์ผู้เล่น (Dear Days Standard)

ใช้สกิลนี้ในการตัดสินใจด้านหน้าตา UI, สี, ตัวอักษร, ไอคอน และความลื่นไหลของการเล่น

## 1. อัตลักษณ์งานภาพ Cardfight!! Vanguard: Dear Days
- **โทนสีและบรรยากาศ**: พื้นหลังสนามโทนลึกคมเข้ม (`#020617` ถึง `#0f172a`) ตัดด้วยเส้นนำสายตาสี Cyan/Sky สำหรับผู้เล่น และ Rose/Crimson สำหรับคู่แข่ง พร้อมสี Amber/Gold สำหรับจังหวะสำคัญ (Trigger, Persona Ride, Over Trigger)
- **ความคมชัดเหนือความหวือหวา**: ตัวเลข Power, Critical, Shield และป้ายสถานะ (`พฤกษามังกร`, `DRIVE +N`, `UnisonDress`) ต้องอ่านออกชัดเจนทันทีแม้มองจากมุมกล้องเต็มสนาม โดยใช้ `tabular-nums` กับตัวเลขที่เปลี่ยนค่าตลอดเวลา
- **ไอคอนมาตรฐานเกม**: ใช้ไอคอน Power, Shield, Critical และ Trigger Symbol ที่เป็นของจริงในโปรเจกต์ (`StatIcons.tsx`, `triggerAura.ts`) แทนอีโมจิหรือไอคอนทั่วไปเมื่อเป็นค่าสถานะบนสนาม

## 2. ความประณีตของ Layout & Motion (Visual Restraint)
- **Zero Pill & Gradient Spam**: ห้ามยัดป้าย Pill หลากสีซ้อนกันเกินจำเป็น หรือใช้ Blur/Glow ฟุ้งจนบังอาร์ตการ์ดและลด FPS
- **จังหวะแอนิเมชันพอดีตา**:
  - การบินการ์ด (`FlightCard`), การพลิกเปิด Drive/Damage Check, และการหมุนกลับหัวการ์ดฝั่งคู่แข่งต้องลื่นไหล ต่อเนื่อง ไม่กระโดดวาร์ป และไม่ค้างบังช่องสนาม
  - หลังซูมออกจากการ Check สนามต้องสว่างต่อเนื่อง ห้ามเกิดอาการจอวูบมืดหรือภาพกระพริบโหลดซ้ำ
- **เคารพหน้าจอที่ลงตัวแล้ว**: รักษาโครงสร้างและเอกลักษณ์ของ `Lobby.tsx`, `MatchVsLoadingScreen.tsx` และสัดส่วนสนาม Playmat ไม่รื้อดีไซน์เดิมโดยไม่มีคำสั่ง
