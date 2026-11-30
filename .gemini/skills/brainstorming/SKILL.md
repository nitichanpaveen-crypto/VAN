---
name: Brainstorming
description: Explore codebase architecture, trace ripple effects, clarify ambiguities, and design clean solutions before writing code.
---

# Brainstorming — วิเคราะห์ ออกแบบ และวางแผนก่อนลงมือเขียนโค้ด

ใช้สกิลนี้ก่อนแก้ไขฟีเจอร์ใหม่ ปรับกติกาเกม หรือแก้บั๊กที่มีผลกระทบข้ามหลายโมดูล

## 1. อ่านบริบทจริงของระบบก่อนคิดโซลูชัน (Context First)
- อ่าน `AGENT_RULES.md` และ `RULES_REFERENCE.md` ทุกครั้งเมื่อเริ่มงานใหม่
- ไล่ความสัมพันธ์แบบ Top-down ของระบบการ์ดเกม:
  1. `src/types/game.ts` — โครงสร้าง State, Action, VisualEvent
  2. `src/data/cards.ts` — ข้อมูลการ์ด, Nation, Type, Asset Path
  3. `src/utils/gameLogic.ts` — กฎเกม, Phase, Trigger, Skill Resolution
  4. `src/utils/botAi.ts` — พฤติกรรมบอทและลำดับจังหวะเล่น
  5. `src/components/PlaymatField.tsx` และ Modals — การแสดงผล, Animation, Zoom, ฝั่งผู้เล่น vs ฝั่งคู่แข่ง (180°)

## 2. ระบุ Edge Cases และผลกระทบข้ามส่วน (Impact Matrix)
ก่อนแก้ไขทุกครั้ง ให้ตั้งคำถามและตรวจเช็ก 5 ข้อต่อไปนี้:
1. **Solo vs Bot vs Multiplayer**: โค้ดทำงานตรงกันทั้งโหมด Solo Test, VS Bot และ WebSocket Multiplayer (`server.ts`) หรือไม่?
2. **Player vs Opponent Symmetry**: ฝั่งคู่แข่งกลับหัว `rotate-180` ถูกต้องทั้งตอนบิน (`FlightCard`), ตอนวางบนสนาม, และตอน Drive/Damage Check หรือไม่?
3. **Timer & Lifecycle Cleanup**: มี `setTimeout` / `requestAnimationFrame` ที่อาจยิงซ้ำหรือค้างเมื่อ State เปลี่ยนเร็วหรือไม่?
4. **Asset & Image Safety**: ไฟล์ภาพที่อ้างอิงมีอยู่จริงใน `public/assets/aistudio/` หรือ `src/assets/images/` และไม่ใหญ่เกินจนกระตุกใช่หรือไม่?
5. **Backward Compatibility**: การเปลี่ยนแปลงกระทบ Unit Test (`test/rules.test.ts`) หรือ State เกมเดิมหรือไม่?

## 3. สรุปทางเลือกและถามเฉพาะจุดที่จำเป็น
- หากคำขอมีหลายแนวทางที่ส่งผลต่อ UX/ภาพลักษณ์ ให้เทียบข้อดี-ข้อเสียสั้นๆ (2–3 ตัวเลือก) แล้วตัดสินใจเลือกทางที่เรียบง่าย เสถียร และตรงตามสไตล์ Cardfight!! Vanguard Dear Days ที่สุด
- หากอยู่ในโหมดวางแผนหรือคำสั่งกำกวมจริง ให้ถามผู้ใช้ให้ชัดเจนก่อนลงมือเขียนโค้ด
