# Astralia Connect

**Astralia Connect** คือเว็บไซต์คอมมูนิตี้และระบบจัดการเนื้อหา (CMS) ที่ออกแบบมาเพื่อโฮสต์ฟรีบน **GitHub Pages** ครบวงจรทั้งสำหรับ **ผู้เยี่ยมชม (Visitor Portal)** และ **ผู้ดูแลระบบ (Admin CMS Console)** ภายใต้ธีมสี **ฟ้า - น้ำเงิน - ขาว** พร้อมรองรับทั้ง **โหมดกลางวัน (Day Mode)** และ **โหมดกลางคืน (Night Mode)**

---

## ความสามารถหลัก (Features)

### ฝั่งผู้เยี่ยมชม (Public Portal)
- **หน้าแรก (Home)**: แสดงสถิติเรียลไทม์, แถบประกาศบนสุด, แบนเนอร์โฆษณา/โปรโมท, มอดแนะนำ, อัพเดทโปรแกรมล่าสุด, หมวดหมู่สารานุกรม และบทความเด่น
- **คลังมอด (Mods Hub)**: ค้นหา, กรองตามหมวดหมู่/เวอร์ชันที่รองรับ, สลับมุมมอง Grid/List, หน้ารายละเอียดพร้อมแกลเลอรีรูปภาพ (Lightbox), ประวัติหลายเวอร์ชัน, ปุ่มคัดลอกค่า SHA-256, ปุ่มดาวน์โหลด, กดถูกใจ และบันทึกไว้ดูภายหลัง
- **อัพเดทโปรแกรม (Software Updates)**: แสดงรุ่นล่าสุดพร้อมไฟล์ดาวน์โหลดหลายระบบปฏิบัติการ (Windows, macOS, Linux, Portable), กรองตามโปรแกรมและช่องทาง (`Stable`, `Beta`, `Alpha`, `Hotfix`) และ Changelog แยกป้ายสีชัดเจน
- **สารานุกรม (Encyclopedia / Wiki)**: ระบบนำทางแบบต้นไม้หมวดหมู่, กล่องสรุปข้อมูล (Wiki Infobox), สารบัญในหน้าอัตโนมัติ (TOC), และรองรับลิงก์เชื่อมโยงระหว่างหัวข้อ (`[[slug|ชื่อ]]`)
- **บทความ (Articles)**: บทความแนะนำ, กรองหมวดหมู่/แท็ก, คำนวณเวลาในการอ่านอัตโนมัติ และแถบแสดงความคืบหน้าการอ่าน (Reading Progress Bar)
- **ศูนย์ชุมชน & อื่นๆ (Hub)**: ประกาศสำคัญ, เครื่องมือและลิงก์เครือข่ายชุมชน, รายการที่ผู้เยี่ยมชมบันทึกไว้ (Bookmarks), สถานะระบบ (Service Status), คำถามที่พบบ่อย (FAQ Accordion) และแบบฟอร์มส่งมอด/ติดต่อผ่าน GitHub Issues
- **ค้นหาด่วนทั้งเว็บ (`Ctrl + K`)**, สลับ **โหมดกลางวัน / กลางคืน** และสลับภาษาเมนู **TH / EN**

### ฝั่งผู้ดูแลระบบ (`#/admin` — Admin CMS Console)
- **จัดการ & อัพโหลดมอด**: ลากวางหรือเลือกไฟล์มอดเพื่อคำนวณขนาดไฟล์และค่า **SHA-256** อัตโนมัติในเบราว์เซอร์, อัพโหลดรูปปกพร้อมบีบอัดภาพอัตโนมัติ, จัดการหลายเวอร์ชัน และเขียนคำอธิบายด้วย Markdown Split-Preview Editor
- **จัดการอัพเดทโปรแกรม**: ตัวสร้าง Changelog แบบโครงสร้าง, ตัวเพิ่มไฟล์ดาวน์โหลดหลายแพลตฟอร์ม และปุ่มสร้าง **GitHub Release** ได้จากหน้าเว็บ
- **จัดการโฆษณา & แบนเนอร์**: ออกแบบแบนเนอร์ 5 ตำแหน่ง (`top-announcement`, `home-hero-banner`, `home-mid-leaderboard`, `sidebar-card`, `article-inline`), เลือกสไตล์สีหรือพื้นหลังรูปภาพ, ตั้งวันเริ่ม-สิ้นสุด พร้อม **Live Preview** ทันที
- **จัดการสารานุกรม & บทความ**: สร้าง/แก้ไขหมวดหมู่สารานุกรม, กล่อง Infobox และตัวแก้ไข Markdown แบบแบ่งครึ่งจอ
- **จัดการเนื้อหาอื่นๆ & ตั้งค่าเว็บ**: แก้ไขประกาศ, ทรัพยากร, FAQ, สถานะระบบ, ชื่อแบรนด์, ข้อความหน้าแรก และเปลี่ยนรหัสผ่านแอดมิน (เก็บรหัสแบบ SHA-256)
- **ศูนย์ซิงค์ & เผยแพร่ GitHub**: เชื่อมต่อ Repository ด้วย Personal Access Token แล้วกด **เผยแพร่ขึ้น GitHub** เพื่อรวมทุกการแก้ไขและไฟล์อัพโหลดเป็น **1 Atomic Git Commit** หรือดาวน์โหลด/นำเข้าไฟล์ `database.json` แบบออฟไลน์ก็ได้

---

## การเริ่มต้นใช้งานในเครื่อง (Local Development)

```bash
npm install
npm run dev
```

สำหรับ Build เวอร์ชัน Production (สร้างโฟลเดอร์ `dist/`):

```bash
npm run build
npm run preview
```

---

## วิธีโฮสต์บน GitHub Pages (Deploy ฟรี 100%)

### วิธีที่ 1: ใช้สคริปต์ช่วยอัพโหลดบน Windows (`deploy-to-github.ps1`)
1. สร้าง Repository ใหม่บน GitHub (เช่น `astralia-connect`)
2. เปิด PowerShell ในโฟลเดอร์โปรเจกต์แล้วรัน:
   ```powershell
   .\deploy-to-github.ps1 -RepoUrl "https://github.com/<username>/astralia-connect.git"
   ```
3. ไปที่หน้า Repository บน GitHub → **Settings** → **Pages** → ในหัวข้อ **Build and deployment > Source** เลือก **GitHub Actions**

### วิธีที่ 2: ใช้โปรแกรม GitHub Desktop (ไม่ต้องพิมพ์คำสั่ง)
1. เปิด **GitHub Desktop** → **File > Add local repository** แล้วเลือกโฟลเดอร์นี้
2. กด **Publish repository** ขึ้นบัญชี GitHub ของคุณ (`.gitignore` จะข้ามโฟลเดอร์ `node_modules` และ `dist` ให้อัตโนมัติ)
3. ไปที่ Repository บน GitHub → **Settings > Pages > Source** เลือก **GitHub Actions**

### วิธีที่ 3: อัพโหลดผ่านหน้าเว็บ GitHub.com
1. สร้าง Repository ใหม่บน GitHub แล้วกด **uploading an existing file**
2. อัพโหลดทุกไฟล์และโฟลเดอร์ในโปรเจกต์ **ยกเว้น `node_modules/` และ `dist/`** (ต้องมี `.github/workflows/deploy.yml`, `src/`, `public/`, `scripts/`, `tests/`, `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig*.json`)
3. ไปที่ **Settings > Pages > Source** เลือก **GitHub Actions**

ระบบจะรันไฟล์ `.github/workflows/deploy.yml` (ทดสอบ Unit Tests + Build + Deploy) ให้อัตโนมัติภายใน ~1–2 นาที และได้ URL เช่น `https://<username>.github.io/astralia-connect/`

> โปรเจกต์ตั้งค่า `base: './'` และใช้ `HashRouter` เพื่อให้รองรับทั้ง Subpath บน GitHub Pages และ Custom Domain โดยไม่มีปัญหา 404 เมื่อกดรีเฟรชหน้า

---

## การเข้าสู่ระบบผู้ดูแล & เชื่อมต่อ GitHub Sync

1. กดปุ่ม **ผู้ดูแลระบบ** บนแถบด้านบน (หรือไปที่ `#/admin`)
2. รหัสผ่านเริ่มต้นคือ `astralia2026` (หรือกดปุ่ม **เข้าสู่แผงผู้ดูแลทันที (1-Click Demo)** ในครั้งแรก และสามารถเปลี่ยนรหัสผ่านใหม่ได้ในเมนู **ตั้งค่าเว็บไซต์**)
3. หากต้องการเผยแพร่เนื้อหาจากหน้าเว็บตรงเข้า GitHub:
   - สร้าง **Fine-grained Personal Access Token** ที่ GitHub Settings → Developer settings → Personal access tokens
   - เลือก Repository ของเว็บไซต์นี้ และให้สิทธิ์ **Contents: Read and write**
   - นำ Token พร้อมชื่อ Owner, Repo, Branch มากรอกในหน้า **ซิงค์ & เผยแพร่ GitHub** แล้วกดทดสอบการเชื่อมต่อ
   - ทุกครั้งที่แก้ไขข้อมูล กดปุ่ม **เผยแพร่ข้อมูลทั้งหมดขึ้น GitHub** ระบบจะ Commit ไฟล์ใน `public/data/` และ `public/uploads/` ให้อัตโนมัติ และ GitHub Actions จะอัพเดทหน้าเว็บจริงทันที
