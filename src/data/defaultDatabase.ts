import type { SiteDatabase } from '../types/content';
import { DEFAULT_ADMIN_PASSCODE_HASH } from '../utils/crypto.ts';

export const DEFAULT_DATABASE: SiteDatabase = {
  schemaVersion: 1,
  lastModified: '2026-12-14T09:00:00.000Z',
  settings: {
    siteName: 'Astralia Connect',
    tagline: 'ศูนย์รวมมอด อัพเดทโปรแกรม สารานุกรม และคลังความรู้ชุมชน',
    heroBadge: 'GitHub-Powered Community & CMS Platform',
    heroTitle: 'เชื่อมต่อทุกจินตนาการในจักรวาล Astralia Connect',
    heroSubtitle:
      'ดาวน์โหลดมอดคุณภาพสูง ติดตามอัพเดทโปรแกรมล่าสุด ค้นคว้าข้อมูลจากสารานุกรมเชิงลึก และอ่านบทความจากนักพัฒนา — โฮสต์อย่างโปร่งใสบน GitHub พร้อมระบบจัดการสำหรับผู้ดูแลในเว็บเดียว',
    footerDescription:
      'แพลตฟอร์มคอมมูนิตี้และคลังข้อมูลแบบเปิดสำหรับแจกจ่ายมอด อัพเดทซอฟต์แวร์ โฆษณาประชาสัมพันธ์ สารานุกรม และบทความเทคนิค ออกแบบเพื่อทั้งผู้เยี่ยมชมและผู้ดูแลระบบ',
    githubOwner: 'FyodorAndorov',
    githubRepo: 'Astralia-Connect',
    githubBranch: 'main',
    githubDataPath: 'public/data',
    githubUploadPath: 'public/uploads',
    discordUrl: 'https://discord.gg/astralia-connect',
    githubOrgUrl: 'https://github.com/FyodorAndorov/Astralia-Connect',
    contactEmail: 'fyodorandorov1@gmail.com',
    adminPasscodeHash: DEFAULT_ADMIN_PASSCODE_HASH,
    isDefaultPasscode: true,
    enableAds: true,
    enableCommunitySubmissions: true,
    defaultLanguage: 'th',
  },
  mods: [
    {
      id: 'mod-prism-ui',
      slug: 'astralia-prism-ui-overhaul',
      title: 'Astralia Prism UI Overhaul',
      tagline: 'ยกเครื่องอินเทอร์เฟซใหม่ทั้งหมดในสไตล์กระจกฝ้าฟ้า-ขาว พร้อมสลับโหมดกลางวันกลางคืนอัตโนมัติ',
      description: `## ภาพรวมของมอด

**Astralia Prism UI Overhaul** ออกแบบมาเพื่อยกระดับประสบการณ์หน้าจอการใช้งาน (HUD & Menus) ให้สะอาดตา ทันสมัย และอ่านง่ายยิ่งขึ้นด้วยโทนสี **ฟ้า-น้ำเงิน-ขาว** ที่รองรับทั้งโหมดกลางวัน (Day Mode) และโหมดกลางคืน (Night Mode)

### จุดเด่นหลัก
- หน้าต่าง Inventory และ HUD แบบโปร่งแสง (Frosted Glass) ปรับความทึบแสงได้อิสระ
- รองรับหน้าจอความละเอียดตั้งแต่ \`1080p\` ถึง \`4K Ultrawide\` โดยไอคอนไม่แตก
- ปรับปรุงฟอนต์ภาษาไทยให้คมชัด ไม่ซ้อนทับขอบหน้าต่าง
- ใช้ทรัพยากรการ์ดจอน้อยกว่า UI เดิมถึง **18%**

### วิธีติดตั้ง
1. ดาวน์โหลดไฟล์ \`.zip\` เวอร์ชันล่าสุดด้านล่าง
2. เปิดโปรแกรม **Astralia Connect Launcher** แล้วไปที่เมนู \`คลังมอด > ติดตั้งจากไฟล์\`
3. เลือกไฟล์ที่ดาวน์โหลดและกดเปิดใช้งาน จากนั้นรีสตาร์ทโปรแกรม

> แนะนำให้ติดตั้งร่วมกับ [[astralia-mod-loader|Astralia Mod Loader v2.4+]] เพื่อเปิดใช้งานระบบสลับธีมอัตโนมัติตามเวลาจริง`,
      category: 'UI & อินเทอร์เฟซ',
      tags: ['UI', 'HUD', 'Dark Mode', 'Thai Font', '4K'],
      author: 'Naphat Starweaver',
      authorRole: 'Lead UI Architect',
      license: 'MIT',
      compatibility: ['Core 3.2', 'Core 3.1', 'Core 3.0'],
      requirements: ['Astralia Mod Loader v2.4+', 'VRAM ขั้นต่ำ 2 GB'],
      coverImage: './images/mod-prism-ui.jpg',
      screenshots: ['./images/mod-prism-ui.jpg', './images/hero-astralia.jpg'],
      versions: [
        {
          id: 'ver-prism-240',
          version: '2.4.0',
          releaseDate: '2026-12-10',
          changelog: 'เพิ่มโหมด Night Navy, รองรับจอ Ultrawide 21:9 และปรับปรุงการแสดงผลสระภาษาไทยในแชต',
          fileName: 'astralia-prism-ui-v2.4.0.zip',
          fileSizeBytes: 14_820_410,
          sha256: '8f4a9c2e1b7d60a3c4e89f12a0d3c5b7e91234a56f78c90123d4e5f6a7b8c9d0',
          downloadUrl: '#download-demo-prism-240',
          gameVersion: 'Core 3.2',
          isLatest: true,
          downloads: 18420,
        },
        {
          id: 'ver-prism-231',
          version: '2.3.1',
          releaseDate: '2026-11-18',
          changelog: 'แก้ไขปุ่มตั้งค่าทับซ้อนในความละเอียด 1366x768 และลดขนาดไฟล์แพ็กเกจลง 20%',
          fileName: 'astralia-prism-ui-v2.3.1.zip',
          fileSizeBytes: 13_410_200,
          sha256: '3b2e71a9c0f4d8e2b5a1c6f90d2e3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f',
          downloadUrl: '#download-demo-prism-231',
          gameVersion: 'Core 3.1',
          isLatest: false,
          downloads: 9640,
        },
      ],
      downloads: 28060,
      likes: 1842,
      status: 'published',
      featured: true,
      repoUrl: 'https://github.com/astralia-connect/prism-ui-overhaul',
      createdAt: '2026-09-12T08:00:00Z',
      updatedAt: '2026-12-10T11:30:00Z',
    },
    {
      id: 'mod-aurora-shaders',
      slug: 'celestial-aurora-shaders',
      title: 'Celestial Aurora Shaders',
      tagline: 'ชุดแสงเงาออโรร่า ท้องฟ้าดวงดาว และการสะท้อนผิวน้ำระดับภาพยนตร์ที่ยังลื่นไหล 60+ FPS',
      description: `## สัมผัสบรรยากาศท้องฟ้าแห่งแสงเหนือ

**Celestial Aurora Shaders** ยกระดับระบบแสงสีและบรรยากาศด้วยเทคโนโลยี Volumetric Sky & Real-time Water Reflections ที่ออกแบบเฉพาะสำหรับเอนจิน Astralia

### พรีเซ็ตที่มีให้เลือก
| พรีเซ็ต | ความละเอียดเงา | อัตราเฟรมเฉลี่ย (RTX 3060) | เหมาะสำหรับ |
| --- | --- | --- | --- |
| **Breeze (ประหยัด)** | 1024px | 120+ FPS | โน้ตบุ๊ก / การ์ดจอรุ่นเริ่มต้น |
| **Skyline (มาตรฐาน)** | 2048px | 85 FPS | การเล่นทั่วไปทุกวัน |
| **Astral Ultra** | 4096px | 60 FPS | ถ่ายภาพสกรีนช็อต & วิดีโอ 4K |

### ความสามารถเด่น
- แสงออโรร่าสีฟ้า-ครามเคลื่อนไหวอย่างเป็นธรรมชาติในช่วงกลางคืน
- เงาเมฆแบบเรียลไทม์และการหักเหแสงใต้น้ำ
- ปรับโทนสีอัตโนมัติตามภูมิประเทศและสภาพอากาศ

ศึกษาเพิ่มเติมเกี่ยวกับระบบเรนเดอร์ได้ที่ [[prism-shader-pipeline|ระบบ Shader Pipeline ใน Astralia]]`,
      category: 'กราฟิก & แสงเงา',
      tags: ['Shaders', 'Aurora', 'Graphics', 'Lighting', 'Reflections'],
      author: 'Kanya Lumina',
      authorRole: 'Graphics Engineer',
      license: 'Apache-2.0',
      compatibility: ['Core 3.2', 'Core 3.1'],
      requirements: ['การ์ดจอรองรับ Vulkan 1.2 หรือ DirectX 12', 'StarForge Performance Engine (แนะนำ)'],
      coverImage: './images/mod-aurora-shaders.jpg',
      screenshots: ['./images/mod-aurora-shaders.jpg', './images/hero-astralia.jpg'],
      versions: [
        {
          id: 'ver-aurora-312',
          version: '3.1.2',
          releaseDate: '2026-12-08',
          changelog: 'เพิ่มพรีเซ็ต Breeze สำหรับโน้ตบุ๊ก ลดอาการแสงกระพริบบริเวณขอบน้ำตอนกลางคืน',
          fileName: 'celestial-aurora-shaders-3.1.2.zip',
          fileSizeBytes: 28_650_880,
          sha256: 'c1d2e3f4a5b60718293a4b5c6d7e8f9011223344556677889900aabbccddeeff',
          downloadUrl: '#download-demo-aurora-312',
          gameVersion: 'Core 3.2',
          isLatest: true,
          downloads: 34210,
        },
      ],
      downloads: 46890,
      likes: 3120,
      status: 'published',
      featured: true,
      repoUrl: 'https://github.com/astralia-connect/celestial-aurora-shaders',
      createdAt: '2026-08-05T09:00:00Z',
      updatedAt: '2026-12-08T15:20:00Z',
    },
    {
      id: 'mod-starforge-core',
      slug: 'starforge-performance-engine',
      title: 'StarForge Performance Engine',
      tagline: 'โมดูลเร่งประสิทธิภาพระดับเคอร์เนล ลดการใช้ RAM สูงสุด 35% และเพิ่มความเสถียรเฟรมเรต',
      description: `## ทำไมต้องใช้ StarForge?

เมื่อติดตั้งมอดจำนวนมากพร้อมกัน อาการเฟรมตก (Stuttering) และการใช้หน่วยความจำสูงมักเกิดขึ้นบ่อยครั้ง **StarForge Performance Engine** ช่วยจัดระเบียบการโหลด Asset แบบ Asynchronous และบีบอัดแคชหน่วยความจำอัตโนมัติ

### สิ่งที่ StarForge ปรับปรุงให้
- **Async Chunk & Asset Streaming**: โหลดข้อมูลพื้นผิวเบื้องหลังไม่ให้เฟรมสะดุด
- **Smart Memory Pool**: ลดการเรียก Garbage Collection ระหว่างเล่นต่อเนื่องยาวนาน
- **Mod Conflict Telemetry**: แจ้งเตือนทันทีหากพบมอดสองตัวแก้ไขไฟล์เดียวกัน

\`\`\`json
{
  "starforge": {
    "asyncWorkers": "auto",
    "textureCacheLimitMB": 2048,
    "enableFramePacing": true
  }
}
\`\`\`

> ตรวจสอบความถูกต้องของไฟล์ทุกครั้งด้วยค่า SHA-256 ที่ระบุในหน้าดาวน์โหลด อ่านเพิ่มเติมที่ [[sha256-integrity|การตรวจสอบไฟล์ด้วย SHA-256]]`,
      category: 'ประสิทธิภาพ & ระบบ',
      tags: ['FPS Boost', 'Optimization', 'Core', 'Memory', 'Utility'],
      author: 'Astralia Core Team',
      authorRole: 'Official Maintainers',
      license: 'MIT',
      compatibility: ['Core 3.2', 'Core 3.1', 'Core 3.0'],
      requirements: ['Astralia Connect Launcher v3.0+'],
      coverImage: './images/mod-starforge-core.jpg',
      screenshots: ['./images/mod-starforge-core.jpg', './images/article-cloud-sync.jpg'],
      versions: [
        {
          id: 'ver-starforge-185',
          version: '1.8.5',
          releaseDate: '2026-12-12',
          changelog: 'รองรับ CPU หลายคอร์รุ่นใหม่ได้ดีขึ้น 22% และเพิ่มหน้าจอมอนิเตอร์เฟรมเรตแบบย่อ',
          fileName: 'starforge-engine-1.8.5.pak',
          fileSizeBytes: 6_420_100,
          sha256: '77a8b9c0d1e2f30415263748596a7b8c9d0e1f2031425364758697a8b9c0d1e2',
          downloadUrl: '#download-demo-starforge-185',
          gameVersion: 'Core 3.2',
          isLatest: true,
          downloads: 52400,
        },
      ],
      downloads: 61520,
      likes: 4295,
      status: 'published',
      featured: true,
      repoUrl: 'https://github.com/astralia-connect/starforge-engine',
      createdAt: '2026-07-20T10:00:00Z',
      updatedAt: '2026-12-12T09:15:00Z',
    },
    {
      id: 'mod-bluesky-waypoints',
      slug: 'bluesky-map-waypoints',
      title: 'BlueSky Map & Waypoints',
      tagline: 'แผนที่ย่ออัจฉริยะพร้อมระบบปักหมุดพิกัด แชร์ตำแหน่งกับทีม และค้นหาจุดสำคัญในพริบตา',
      description: `## นำทางอย่างแม่นยำด้วย BlueSky Map

ไม่หลงทางอีกต่อไปด้วยแผนที่มินิแมปโทนสีฟ้าคริสตัลที่สามารถซูมเข้า-ออก บันทึกพิกัดโปรด และส่งออกพิกัดให้เพื่อนร่วมทีมผ่านโค้ดสั้นๆ

### ฟีเจอร์สำคัญ
- ปักหมุดไม่จำกัดพร้อมไอคอนและหมวดหมู่สี
- โหมดแผนที่เต็มจอพร้อมตัวกรองทรัพยากรและพื้นที่สำคัญ
- ซิงค์หมุดกับโปรไฟล์คลาวด์ใน Astralia Connect Launcher`,
      category: 'เครื่องมือเสริม (Utility)',
      tags: ['Map', 'Waypoints', 'Multiplayer', 'QoL'],
      author: 'Tawan Horizon',
      authorRole: 'Community Creator',
      license: 'GPL-3.0',
      compatibility: ['Core 3.2', 'Core 3.1'],
      requirements: ['Astralia Mod Loader v2.2+'],
      coverImage: './images/hero-astralia.jpg',
      screenshots: ['./images/hero-astralia.jpg'],
      versions: [
        {
          id: 'ver-bluesky-201',
          version: '2.0.1',
          releaseDate: '2026-12-01',
          changelog: 'เพิ่มการแชร์หมุดแบบคลิกเดียวและปรับไอคอนแผนที่ให้คมชัดขึ้นในโหมดกลางคืน',
          fileName: 'bluesky-waypoints-2.0.1.zip',
          fileSizeBytes: 4_180_540,
          sha256: '4a5b6c7d8e9f00112233445566778899aabbccddeeff00112233445566778899',
          downloadUrl: '#download-demo-bluesky-201',
          gameVersion: 'Core 3.2',
          isLatest: true,
          downloads: 12950,
        },
      ],
      downloads: 15840,
      likes: 980,
      status: 'published',
      featured: false,
      createdAt: '2026-10-03T12:00:00Z',
      updatedAt: '2026-12-01T14:00:00Z',
    },
  ],
  updates: [
    {
      id: 'upd-launcher-320',
      slug: 'astralia-launcher-v3-2-0',
      productName: 'Astralia Connect Launcher',
      version: '3.2.0',
      channel: 'stable',
      title: 'Astralia Connect Launcher v3.2.0 — ติดตั้งมอดคลิกเดียว & ซิงค์ GitHub',
      summary:
        'อัพเดทใหญ่ประจำไตรมาส เพิ่มระบบตรวจสอบไฟล์ SHA-256 อัตโนมัติ, โปรไฟล์ชุดมอดแยกอิสระ และอินเทอร์เฟซโหมดกลางวัน-กลางคืนที่รวดเร็วขึ้น 2 เท่า',
      releaseDate: '2026-12-12',
      highlights: [
        'ติดตั้งและอัพเดทมอดจากคลัง Astralia Connect ได้ในคลิกเดียว',
        'ตรวจสอบ SHA-256 อัตโนมัติทุกไฟล์ก่อนติดตั้งเพื่อความปลอดภัยสูงสุด',
        'สลับโหมดกลางวัน/กลางคืนตามระบบปฏิบัติการอัตโนมัติ',
        'ลดการใช้หน่วยความจำพื้นหลังลง 42%',
      ],
      changelog: [
        { id: 'cl-1', type: 'added', text: 'รองรับการนำเข้าชุดมอด (Modpack Profile) ผ่านไฟล์ JSON และลิงก์ GitHub' },
        { id: 'cl-2', type: 'added', text: 'เพิ่มระบบตรวจสอบความสมบูรณ์ของไฟล์ SHA-256 อัตโนมัติก่อนรันมอด' },
        { id: 'cl-3', type: 'improved', text: 'ปรับปรุงความเร็วในการดึงรายการอัพเดทจาก GitHub Releases เร็วขึ้น 2.4 เท่า' },
        { id: 'cl-4', type: 'improved', text: 'ปรับโฉมธีมฟ้า-น้ำเงิน-ขาวและรองรับฟอนต์ภาษาไทยความคมชัดสูงบนจอ HiDPI' },
        { id: 'cl-5', type: 'fixed', text: 'แก้ไขปัญหาดาวน์โหลดหยุดชะงักเมื่อสลับเครือข่าย Wi-Fi ระหว่างโหลดไฟล์ขนาดใหญ่' },
        { id: 'cl-6', type: 'security', text: 'อัพเกรดไลบรารี TLS และการตรวจสอบลายเซ็นดิจิทัลของแพ็กเกจปลั๊กอิน' },
      ],
      downloads: [
        {
          id: 'dl-win-320',
          platform: 'Windows',
          label: 'Windows 10/11 (x64 Installer)',
          fileName: 'AstraliaConnect-Setup-3.2.0-x64.exe',
          fileSizeBytes: 68_450_000,
          sha256: '9f8e7d6c5b4a392817161514131211100f0e0d0c0b0a09080706050403020100',
          url: '#download-launcher-win-320',
        },
        {
          id: 'dl-mac-320',
          platform: 'macOS',
          label: 'macOS Universal (Apple Silicon & Intel)',
          fileName: 'AstraliaConnect-3.2.0-universal.dmg',
          fileSizeBytes: 74_120_000,
          sha256: '1a2b3c4d5e6f708192a3b4c5d6e7f809102132435465768798a9bacbdcedfe0f',
          url: '#download-launcher-mac-320',
        },
        {
          id: 'dl-linux-320',
          platform: 'Linux',
          label: 'Linux AppImage (x86_64)',
          fileName: 'AstraliaConnect-3.2.0-x86_64.AppImage',
          fileSizeBytes: 64_900_000,
          sha256: '5566778899aabbccddeeff00112233445566778899aabbccddeeff0011223344',
          url: '#download-launcher-linux-320',
        },
      ],
      notes: `### คำแนะนำก่อนอัพเกรดจาก v3.1.x
ผู้ใช้เวอร์ชัน 3.1.x สามารถติดตั้งทับได้ทันทีโดยโปรไฟล์มอดและการตั้งค่าทั้งหมดจะถูกย้ายมาโดยอัตโนมัติ (แนะนำให้สำรองโปรไฟล์ไว้ก่อนในเมนู \`Settings > Backup\`)`,
      featured: true,
      status: 'published',
      releaseUrl: 'https://github.com/astralia-connect/launcher/releases/tag/v3.2.0',
    },
    {
      id: 'upd-studio-280b',
      slug: 'astralia-mod-studio-v2-8-0-beta',
      productName: 'Astralia Mod Studio',
      version: '2.8.0-beta.2',
      channel: 'beta',
      title: 'Astralia Mod Studio v2.8.0 Beta — เครื่องมือแพ็กมอดและพรีวิว Manifest',
      summary:
        'รุ่นทดสอบสำหรับนักพัฒนามอด มาพร้อมตัวช่วยสร้างไฟล์ manifest.json เวอร์ชัน 2, เครื่องมือบีบอัดภาพอัตโนมัติ และปุ่มส่งออกขึ้น GitHub Releases',
      releaseDate: '2026-12-06',
      highlights: [
        'ตัวตรวจสอบความถูกต้องของ manifest.json แบบเรียลไทม์',
        'คำนวณ SHA-256 และสร้างไฟล์แพ็กเกจ .zip / .pak ในขั้นตอนเดียว',
        'พรีวิวการ์ดมอดก่อนอัพโหลดเข้า Astralia Connect',
      ],
      changelog: [
        { id: 'cl-s1', type: 'added', text: 'เพิ่ม Schema Validator สำหรับ Manifest v2 พร้อมคำแนะนำแก้ข้อผิดพลาดภาษาไทย' },
        { id: 'cl-s2', type: 'added', text: 'เพิ่มคำสั่งส่งออก Release Bundle สำหรับอัพโหลดเข้าคลัง Astralia Connect' },
        { id: 'cl-s3', type: 'fixed', text: 'แก้ไขปัญหาไฟล์ชื่อภาษาไทยในซิปแสดงผลผิดพลาดบน macOS' },
      ],
      downloads: [
        {
          id: 'dl-studio-portable',
          platform: 'Portable',
          label: 'Cross-Platform Portable Archive (.zip)',
          fileName: 'AstraliaModStudio-2.8.0-beta.2-portable.zip',
          fileSizeBytes: 41_200_000,
          sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          url: '#download-studio-280b',
        },
      ],
      notes: 'รุ่น Beta เหมาะสำหรับผู้พัฒนาและผู้ทดสอบ หากพบบั๊กสามารถแจ้งผ่านหน้า ชุมชน & อื่นๆ ได้ทันที',
      featured: false,
      status: 'published',
      releaseUrl: 'https://github.com/astralia-connect/mod-studio/releases',
    },
    {
      id: 'upd-launcher-314',
      slug: 'astralia-launcher-v3-1-4-hotfix',
      productName: 'Astralia Connect Launcher',
      version: '3.1.4',
      channel: 'hotfix',
      title: 'Astralia Connect Launcher v3.1.4 — แก้ไขด่วนระบบสำรองมิเรอร์ดาวน์โหลด',
      summary: 'แพตช์แก้ไขด่วนเพื่อเพิ่มความเสถียรของเซิร์ฟเวอร์มิเรอร์และการสลับโหนดอัตโนมัติในโซนเอเชียตะวันออกเฉียงใต้',
      releaseDate: '2026-11-24',
      highlights: ['สลับมิเรอร์สำรองอัตโนมัติเมื่อเชื่อมต่อช้า', 'แก้ไขบั๊กแคชไอคอนมอดไม่อัพเดท'],
      changelog: [
        { id: 'cl-h1', type: 'fixed', text: 'แก้ไขปัญหาดาวน์โหลดช้าในบางเครือข่ายด้วยการเพิ่ม Fallback Mirror CDN' },
        { id: 'cl-h2', type: 'fixed', text: 'แก้ไขบั๊กภาพหน้าปกมอดไม่รีเฟรชหลังอัพเดทเวอร์ชันใหม่' },
      ],
      downloads: [
        {
          id: 'dl-win-314',
          platform: 'Windows',
          label: 'Windows Patcher (x64)',
          fileName: 'AstraliaConnect-3.1.4-patch.exe',
          fileSizeBytes: 18_540_000,
          sha256: '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff',
          url: '#download-launcher-win-314',
        },
      ],
      notes: 'แนะนำให้อัพเกรดเป็นเวอร์ชัน 3.2.0 เพื่อรับฟีเจอร์ล่าสุดครบถ้วน',
      featured: false,
      status: 'published',
    },
  ],
  ads: [
    {
      id: 'ad-top-release',
      title: 'เปิดตัว Astralia Connect Launcher v3.2.0 พร้อมระบบซิงค์ GitHub และติดตั้งมอดคลิกเดียว!',
      subtitle: 'ดาวน์โหลดฟรีสำหรับ Windows, macOS และ Linux',
      badgeText: 'ประกาศใหม่',
      ctaText: 'ดูรายละเอียดอัพเดท',
      targetUrl: '#/updates',
      slot: 'top-announcement',
      style: 'sky-gradient',
      active: true,
      priority: 1,
      clicks: 342,
      impressions: 4120,
      createdAt: '2026-12-12T08:00:00Z',
      updatedAt: '2026-12-12T08:00:00Z',
    },
    {
      id: 'ad-hero-creator',
      title: 'เปิดรับสมัครนักพัฒนาเข้าโครงการ Astralia Creator Program 2026',
      subtitle: 'อัพโหลดมอดของคุณบน Astralia Connect รับป้าย Verified Creator, พื้นที่แบนเนอร์โปรโมทหน้าแรก และสถิติดาวน์โหลดครบวงจรฟรี',
      badgeText: 'โปรโมท / โฆษณา',
      ctaText: 'สมัครเข้าร่วมโครงการ',
      targetUrl: '#/hub',
      slot: 'home-hero-banner',
      style: 'image',
      imageUrl: './images/banner-astralia-promo.jpg',
      active: true,
      priority: 1,
      clicks: 814,
      impressions: 12450,
      createdAt: '2026-12-01T08:00:00Z',
      updatedAt: '2026-12-10T08:00:00Z',
    },
    {
      id: 'ad-mid-cloud',
      title: 'โฮสต์มอดและไฟล์อัพเดทของคุณอย่างมั่นใจด้วย GitHub Pages + Releases',
      subtitle: 'รองรับการจัดการข้อมูล สารานุกรม และบทความผ่านระบบ Admin ของ Astralia Connect พร้อมซิงค์เข้า Repository อัตโนมัติ',
      badgeText: 'พื้นที่โฆษณา',
      ctaText: 'ทดลองเปิดแผงผู้ดูแลระบบ',
      targetUrl: '#/admin',
      slot: 'home-mid-leaderboard',
      style: 'royal-gradient',
      active: true,
      priority: 1,
      clicks: 529,
      impressions: 9830,
      createdAt: '2026-12-03T08:00:00Z',
      updatedAt: '2026-12-09T08:00:00Z',
    },
    {
      id: 'ad-sidebar-discord',
      title: 'ชุมชน Discord Astralia Connect',
      subtitle: 'พูดคุยกับนักสร้างมอด ถาม-ตอบปัญหาเทคนิค และรับแจ้งเตือนอัพเดทโปรแกรมก่อนใคร',
      badgeText: 'ชุมชนแนะนำ',
      ctaText: 'เข้าสู่ศูนย์ชุมชน',
      targetUrl: '#/hub',
      slot: 'sidebar-card',
      style: 'ice-glass',
      active: true,
      priority: 1,
      clicks: 418,
      impressions: 7650,
      createdAt: '2026-11-28T08:00:00Z',
      updatedAt: '2026-12-05T08:00:00Z',
    },
    {
      id: 'ad-article-sdk',
      title: 'เริ่มต้นพัฒนาส่วนเสริมด้วย Astralia Core SDK',
      subtitle: 'อ่านคู่มือโครงสร้าง Manifest v2 และแนวทางสร้างมอดคุณภาพสูงได้ฟรีในสารานุกรม',
      badgeText: 'แนะนำสำหรับนักพัฒนา',
      ctaText: 'เปิดสารานุกรม',
      targetUrl: '#/encyclopedia/manifest-schema-v2',
      slot: 'article-inline',
      style: 'sky-gradient',
      active: true,
      priority: 1,
      clicks: 276,
      impressions: 5410,
      createdAt: '2026-12-04T08:00:00Z',
      updatedAt: '2026-12-04T08:00:00Z',
    },
  ],
  encyclopediaCategories: [
    {
      id: 'cat-core',
      slug: 'core-systems',
      name: 'ระบบพื้นฐาน (Core Systems)',
      description: 'โครงสร้างหลักของ Astralia Connect, Mod Loader และระบบการทำงานเบื้องหลัง',
      icon: 'cpu',
      accent: 'sky',
    },
    {
      id: 'cat-modding',
      slug: 'mod-architecture',
      name: 'สถาปัตยกรรมมอด (Modding Docs)',
      description: 'คู่มือมาตรฐานไฟล์ Manifest, Shader Pipeline และแนวทางพัฒนามอด',
      icon: 'layers',
      accent: 'blue',
    },
    {
      id: 'cat-compendium',
      slug: 'astral-compendium',
      name: 'สารานุกรมโลก & ไอเทม',
      description: 'รวบรวมองค์ความรู้ ประวัติศาสตร์ วัตถุดิบ และสารานุกรมเชิงลึกในจักรวาล Astralia',
      icon: 'sparkles',
      accent: 'cyan',
    },
    {
      id: 'cat-security',
      slug: 'security-hosting',
      name: 'ความปลอดภัย & โฮสติ้ง GitHub',
      description: 'การตรวจสอบไฟล์ SHA-256, การตั้งค่า GitHub Pages และระบบ CMS ไร้เซิร์ฟเวอร์',
      icon: 'shield',
      accent: 'indigo',
    },
  ],
  encyclopedia: [
    {
      id: 'wiki-mod-loader',
      slug: 'astralia-mod-loader',
      title: 'สถาปัตยกรรม Astralia Mod Loader',
      subtitle: 'กลไกการโหลด จัดลำดับ และแยกแซนด์บ็อกซ์มอดอย่างปลอดภัย',
      categoryId: 'cat-core',
      summary: 'อธิบายลำดับขั้นตอนการทำงานของ Astralia Mod Loader ตั้งแต่การอ่าน Manifest, การแก้ Dependency ไปจนถึงการสลับโหลดทรัพยากรแบบเรียลไทม์',
      content: `## ภาพรวมการทำงาน

**Astralia Mod Loader (AML)** ทำหน้าที่เป็นชั้นกลางระหว่างโปรแกรมหลักและมอดเสริมที่ผู้ใช้ติดตั้ง โดยออกแบบให้ทำงานแบบ **Non-destructive Overlay** จึงไม่แก้ไขไฟล์ต้นฉบับของโปรแกรม

## ขั้นตอนการเริ่มต้น (Boot Lifecycle)

1. **Discovery Phase**: สแกนโฟลเดอร์ \`mods/\` และอ่านไฟล์ [[manifest-schema-v2|manifest.json]] ของแต่ละมอด
2. **Integrity Check**: คำนวณค่าแฮช [[sha256-integrity|SHA-256]] เพื่อยืนยันว่าไฟล์ไม่เสียหายหรือถูกดัดแปลง
3. **Dependency Graph**: จัดเรียงลำดับการโหลดตามความสัมพันธ์ \`requires\` และ \`loadAfter\`
4. **Mount & Initialize**: เชื่อมต่อทรัพยากร UI, Shader และสคริปต์เข้ากับระบบหลัก

## ตารางลำดับความสำคัญของการโหลด

| ระดับชั้น (Layer) | ประเภทมอด | ลำดับการโหลด |
| --- | --- | --- |
| Layer 0 | Core Engine / Performance (เช่น StarForge) | โหลดก่อนสุด |
| Layer 1 | Library & Shared Assets | โหลดรองลงมา |
| Layer 2 | Gameplay & Content Mods | โหลดตามลำดับตัวอักษร/Dependency |
| Layer 3 | UI & Shaders (เช่น Prism UI, Aurora) | โหลดท้ายสุดเพื่อทับทรัพยากรภาพ |

> หากมอดสองตัวปรับแก้ทรัพยากรเดียวกัน ตัวที่อยู่ลำดับหลังกว่าจะเป็นฝ่ายมีผลใช้งาน (Last-wins policy)`,
      infobox: [
        { label: 'รหัสโมดูล', value: 'AML-Core v2.4' },
        { label: 'ภาษาหลัก', value: 'TypeScript / Rust' },
        { label: 'รูปแบบไฟล์ที่รองรับ', value: '.zip, .pak, .amod' },
        { label: 'สถานะ', value: 'Stable (ใช้งานจริง)' },
        { label: 'ผู้ดูแลหลัก', value: 'Astralia Core Team' },
      ],
      tags: ['Mod Loader', 'Architecture', 'Core', 'Lifecycle'],
      relatedSlugs: ['manifest-schema-v2', 'sha256-integrity'],
      author: 'Astralia Core Team',
      status: 'published',
      featured: true,
      views: 8420,
      createdAt: '2026-09-01T08:00:00Z',
      updatedAt: '2026-12-10T10:00:00Z',
    },
    {
      id: 'wiki-manifest-v2',
      slug: 'manifest-schema-v2',
      title: 'โครงสร้างไฟล์ manifest.json เวอร์ชัน 2',
      subtitle: 'มาตรฐานข้อมูลกำกับมอดสำหรับนักพัฒนาบน Astralia Connect',
      categoryId: 'cat-modding',
      summary: 'เอกสารอ้างอิงโครงสร้างฟิลด์บังคับและฟิลด์เสริมของ manifest.json เวอร์ชัน 2 สำหรับแพ็กเกจมอดทุกประเภท',
      content: `## โครงสร้างพื้นฐาน

ทุกแพ็กเกจมอดที่เผยแพร่บน **Astralia Connect** จำเป็นต้องมีไฟล์ \`manifest.json\` ไว้ที่โฟลเดอร์บนสุดของไฟล์แพ็กเกจ

\`\`\`json
{
  "schemaVersion": 2,
  "id": "astralia.prism-ui",
  "name": "Astralia Prism UI Overhaul",
  "version": "2.4.0",
  "author": "Naphat Starweaver",
  "compatibleCore": ">=3.0.0 <4.0.0",
  "requires": [
    { "id": "astralia.mod-loader", "version": ">=2.4.0" }
  ],
  "entryPoints": {
    "ui": "assets/prism-theme.json"
  }
}
\`\`\`

## รายละเอียดฟิลด์สำคัญ

- **id**: รหัสเฉพาะแบบ reverse-domain ห้ามซ้ำกับมอดอื่น
- **version**: ใช้มาตรฐาน Semantic Versioning (\`MAJOR.MINOR.PATCH\`)
- **compatibleCore**: ระบุช่วงเวอร์ชันโปรแกรมที่รองรับ
- **requires**: ระบุมอดหรือไลบรารีที่จำเป็นต้องติดตั้งร่วมกัน

## การตรวจสอบก่อนอัพโหลด

สามารถทดสอบความถูกต้องได้ผ่าน **Astralia Mod Studio** หรือระบบตรวจสอบอัตโนมัติในหน้าผู้ดูแลระบบของเว็บไซต์นี้`,
      infobox: [
        { label: 'เวอร์ชัน Schema', value: 'v2.0' },
        { label: 'รูปแบบไฟล์', value: 'UTF-8 JSON' },
        { label: 'เครื่องมือตรวจสอบ', value: 'Astralia Mod Studio' },
        { label: 'อัพเดทล่าสุด', value: 'ธ.ค. 2026' },
      ],
      tags: ['Manifest', 'JSON', 'SDK', 'Developer'],
      relatedSlugs: ['astralia-mod-loader', 'prism-shader-pipeline'],
      author: 'Naphat Starweaver',
      status: 'published',
      featured: true,
      views: 6190,
      createdAt: '2026-09-14T08:00:00Z',
      updatedAt: '2026-12-06T09:00:00Z',
    },
    {
      id: 'wiki-shader-pipeline',
      slug: 'prism-shader-pipeline',
      title: 'ระบบ Shader Pipeline และแสงสีใน Astralia',
      subtitle: 'เจาะลึกการเรนเดอร์แสงออโรร่า เงาเมฆ และการสะท้อนผิวน้ำ',
      categoryId: 'cat-modding',
      summary: 'ทำความเข้าใจขั้นตอน Deferred Rendering, Post-processing และวิธีปรับแต่งพารามิเตอร์ Shader ให้ได้ภาพสวยงามโดยไม่กินสเปกเครื่อง',
      content: `## สถาปัตยกรรม Deferred Rendering

เอนจินกราฟิกใน Astralia ใช้สถาปัตยกรรม **Deferred Shading** ร่วมกับ Forward Transparency Pass สำหรับพื้นผิวกระจกและน้ำ

## ลำดับการทำงานของเฟรม

1. **G-Buffer Pass**: เก็บข้อมูลสีพื้นฐาน (Albedo), ความหยาบ (Roughness), Normal และ Depth
2. **Shadow Cascade Pass**: คำนวณเงาแสงอาทิตย์และแสงจันทร์ 3 ระดับระยะทาง
3. **Volumetric Sky & Aurora Pass**: เรนเดอร์ม่านแสงออโรร่าและเมฆหลายชั้น
4. **Post-Processing**: ปรับ Bloom, Tone Mapping และ Anti-Aliasing (TAA / SMAA)

## เคล็ดลับเพิ่มประสิทธิภาพ

- ลด \`shadowResolution\` จาก \`4096\` เหลือ \`2048\` ช่วยประหยัด VRAM ได้มากกว่า 40%
- เปิดใช้ร่วมกับมอด **StarForge Performance Engine** เพื่อควบคุม Frame Pacing ให้สม่ำเสมอ`,
      infobox: [
        { label: 'Graphics API', value: 'Vulkan 1.2 / DX12' },
        { label: 'เรนเดอร์หลัก', value: 'Deferred + Forward' },
        { label: 'มอดอ้างอิง', value: 'Celestial Aurora Shaders' },
      ],
      tags: ['Shaders', 'Graphics', 'Vulkan', 'Rendering'],
      relatedSlugs: ['astralia-mod-loader', 'manifest-schema-v2'],
      author: 'Kanya Lumina',
      status: 'published',
      featured: false,
      views: 4320,
      createdAt: '2026-10-08T08:00:00Z',
      updatedAt: '2026-12-08T12:00:00Z',
    },
    {
      id: 'wiki-starlight-crystals',
      slug: 'starlight-crystal-compendium',
      title: 'สารานุกรมคริสตัลแห่งแสงดาว (Starlight Crystals)',
      subtitle: 'ข้อมูลแหล่งกำเนิด คุณสมบัติ และตารางการประยุกต์ใช้งานในโลก Astralia',
      categoryId: 'cat-compendium',
      summary: 'รวบรวมข้อมูลคริสตัลธาตุแสงดาวทั้ง 4 ชนิด ระดับความหายาก พิกัดที่พบ และการใช้งานร่วมกับระบบคราฟต์ขั้นสูง',
      content: `## กำเนิดของคริสตัลแห่งแสงดาว

**คริสตัลแห่งแสงดาว (Starlight Crystals)** คือแร่ผลึกเรืองแสงสีฟ้าครามที่ก่อตัวขึ้นตามยอดเขาสูงและแนวธารน้ำแข็งในช่วงปรากฏการณ์ออโรร่าเข้มข้น

## ตารางจำแนกชนิดคริสตัล

| ชื่อชนิด | เฉดสี | ระดับความหายาก | พื้นที่ที่พบมาก | การใช้งานหลัก |
| --- | --- | --- | --- | --- |
| **Azure Shard** | ฟ้าอ่อน | ทั่วไป | ที่ราบสูงลูมินา | ผลิตแหล่งพลังงานพื้นฐาน |
| **Cobalt Prism** | น้ำเงินเข้ม | หายาก | หุบเขาธารน้ำแข็ง | อัพเกรดเลนส์นำทางและเสาสื่อสาร |
| **Celestial Core** | ขาวประกายฟ้า | หายากมาก | ยอดหอดูดาวเหนือ | แกนกลางเครื่องปฏิกรณ์แสงดาว |
| **Void Sapphire** | ครามลึก | ตำนาน | โถงใต้ทะเลลึก | ปลดล็อกเทคโนโลยีมิติเชื่อมต่อ |

## หมายเหตุจากนักสำรวจ

> ในช่วงคืนที่แสงออโรร่าปรากฏเต็มท้องฟ้า อัตราการพบผลึกระดับ **Cobalt Prism** จะเพิ่มขึ้น 1.5 เท่า`,
      infobox: [
        { label: 'หมวดหมู่', value: 'แร่ธาตุ & พลังงาน' },
        { label: 'จำนวนสายพันธุ์', value: '4 ระดับหลัก' },
        { label: 'คุณสมบัติเด่น', value: 'นำพลังงานแสงสูง' },
        { label: 'ความเข้ากันได้', value: 'Astralia World v3.x' },
      ],
      tags: ['Lore', 'Compendium', 'Items', 'Crystals'],
      relatedSlugs: ['astralia-mod-loader'],
      author: 'Arthit Archivist',
      status: 'published',
      featured: true,
      views: 5710,
      createdAt: '2026-10-20T08:00:00Z',
      updatedAt: '2026-12-02T16:00:00Z',
    },
    {
      id: 'wiki-sha256-integrity',
      slug: 'sha256-integrity',
      title: 'การตรวจสอบความถูกต้องของไฟล์ด้วย SHA-256',
      subtitle: 'วิธีเช็กไฟล์มอดและโปรแกรมที่ดาวน์โหลดให้ปลอดภัย 100%',
      categoryId: 'cat-security',
      summary: 'คู่มืออธิบายหลักการ Checksum ด้วย SHA-256 และคำสั่งตรวจสอบบน Windows, macOS และ Linux',
      content: `## ทำไมต้องตรวจสอบ SHA-256?

ทุกไฟล์ที่อัพโหลดผ่านหน้าผู้ดูแลระบบของ **Astralia Connect** จะถูกคำนวณลายนิ้วมือดิจิทัล **SHA-256** อัตโนมัติ เพื่อให้ผู้เยี่ยมชมมั่นใจได้ว่าไฟล์ที่ดาวน์โหลดตรงกับต้นฉบับทุกไบต์

## วิธีตรวจสอบบนเครื่องของคุณ

### Windows (PowerShell)
\`\`\`powershell
Get-FileHash .\astralia-prism-ui-v2.4.0.zip -Algorithm SHA256
\`\`\`

### macOS / Linux
\`\`\`bash
shasum -a 256 astralia-prism-ui-v2.4.0.zip
\`\`\`

นำรหัส 64 ตัวอักษรที่ได้มาเทียบกับค่า SHA-256 ในหน้าดาวน์โหลดของเว็บไซต์ หากตรงกันทุกตัวอักษรแสดงว่าไฟล์สมบูรณ์และปลอดภัย`,
      infobox: [
        { label: 'อัลกอริทึม', value: 'SHA-256 (256-bit)' },
        { label: 'ความยาวรหัส', value: '64 Hex Characters' },
        { label: 'ระดับความปลอดภัย', value: 'มาตรฐานอุตสาหกรรม' },
      ],
      tags: ['Security', 'SHA-256', 'Verification', 'Guide'],
      relatedSlugs: ['github-pages-cms', 'astralia-mod-loader'],
      author: 'Astralia Security Team',
      status: 'published',
      featured: false,
      views: 3890,
      createdAt: '2026-11-01T08:00:00Z',
      updatedAt: '2026-12-09T08:00:00Z',
    },
    {
      id: 'wiki-github-cms',
      slug: 'github-pages-cms',
      title: 'คู่มือระบบจัดการเนื้อหาบน GitHub Pages',
      subtitle: 'วิธีใช้แผงผู้ดูแลระบบ Astralia Connect เผยแพร่ข้อมูลตรงสู่ GitHub',
      categoryId: 'cat-security',
      summary: 'อธิบายสถาปัตยกรรม Static CMS ของ Astralia Connect ที่ช่วยให้ผู้ดูแลระบบแก้ไขมอด อัพเดท โฆษณา สารานุกรม และบทความได้จากหน้าเว็บโดยไม่ต้องมีเซิร์ฟเวอร์ฐานข้อมูล',
      content: `## แนวคิด GitHub-Backed CMS

**Astralia Connect** ทำงานเป็นเว็บแอปพลิเคชันแบบ Static ที่โฮสต์ฟรีบน **GitHub Pages** โดยเก็บเนื้อหาทั้งหมดเป็นไฟล์ JSON ที่มีโครงสร้างชัดเจนใน \`public/data/\`

## ขั้นตอนการใช้งานสำหรับผู้ดูแลระบบ

1. สร้าง **Fine-grained Personal Access Token (PAT)** บน GitHub โดยให้สิทธิ์ \`Contents: Read and write\` เฉพาะ Repository ของเว็บไซต์นี้
2. เปิดหน้า **ผู้ดูแลระบบ (Admin)** แล้วเข้าสู่เมนู **ซิงค์ & เผยแพร่ GitHub**
3. กรอกชื่อ \`Owner\`, \`Repository\`, \`Branch\` และวาง Token แล้วกดทดสอบการเชื่อมต่อ
4. เพิ่มหรือแก้ไขมอด อัพเดท โฆษณา สารานุกรม หรือบทความได้ตามต้องการ จากนั้นคลิก **เผยแพร่ขึ้น GitHub** เพียงปุ่มเดียว

> ระบบจะรวมไฟล์ข้อมูลและรูปภาพที่อัพโหลดใหม่ทั้งหมดเป็น **1 Commit** อย่างเป็นระเบียบ และ GitHub Actions จะทำการ Build & Deploy หน้าเว็บใหม่ให้อัตโนมัติภายใน ~1 นาที`,
      infobox: [
        { label: 'โฮสติ้ง', value: 'GitHub Pages' },
        { label: 'API ที่ใช้', value: 'GitHub Git Data API' },
        { label: 'ค่าใช้จ่ายโฮสต์', value: 'ฟรี (Static Hosting)' },
        { label: 'ไฟล์ข้อมูลหลัก', value: 'public/data/database.json' },
      ],
      tags: ['GitHub Pages', 'CMS', 'Admin', 'Deploy'],
      relatedSlugs: ['sha256-integrity'],
      author: 'Astralia Core Team',
      status: 'published',
      featured: true,
      views: 5210,
      createdAt: '2026-11-15T08:00:00Z',
      updatedAt: '2026-12-13T08:00:00Z',
    },
  ],
  articles: [
    {
      id: 'art-github-cms',
      slug: 'building-astralia-connect-on-github-pages',
      title: 'เบื้องหลัง Astralia Connect: สร้างเว็บคอมมูนิตี้และระบบ CMS บน GitHub Pages แบบไร้เซิร์ฟเวอร์',
      excerpt:
        'เจาะลึกแนวคิดการออกแบบเว็บไซต์ศูนย์รวมมอด สารานุกรม และระบบจัดการผู้ดูแลที่ทำงานได้เต็มประสิทธิภาพบน GitHub Pages โดยไม่ต้องเสียค่าเช่าเซิร์ฟเวอร์รายเดือน',
      content: `## ทำไมคอมมูนิตี้สมัยใหม่ถึงเลือกโฮสต์บน GitHub?

การดูแลเว็บไซต์คอมมูนิตี้ที่มีทั้งคลังมอด อัพเดทโปรแกรม สารานุกรม และบทความ มักมีต้นทุนเซิร์ฟเวอร์และฐานข้อมูลที่เพิ่มขึ้นตามจำนวนผู้เข้าชม แต่ด้วย **GitHub Pages** ร่วมกับสถาปัตยกรรม Static Data + GitHub API เราสามารถให้บริการผู้เยี่ยมชมหลายหมื่นคนได้อย่างรวดเร็วและเสถียรโดยแทบไม่มีค่าใช้จ่าย

## สถาปัตยกรรมสองโหมด: ผู้เยี่ยมชมไว ผู้ดูแลใช้งานง่าย

### 1. ฝั่งผู้เยี่ยมชม (Ultra-fast Edge Static)
ข้อมูลทั้งหมดถูกโหลดจากไฟล์ JSON ที่แจกจ่ายผ่าน CDN ของ GitHub ทำให้การค้นหา กรองหมวดหมู่ สลับหน้ามอด และเปิดอ่านสารานุกรมเกิดขึ้นแทบจะในทันที (Instant Navigation)

### 2. ฝั่งผู้ดูแลระบบ (In-Browser CMS + Atomic Git Commit)
แทนที่จะต้องเปิดโค้ดแก้ไขไฟล์ JSON ด้วยมือ ผู้ดูแลสามารถใช้งานเครื่องมือครบวงจรภายในเว็บไซต์:
- **ลากวางอัพโหลดมอดและรูปภาพ** พร้อมคำนวณ SHA-256 และบีบอัดภาพอัตโนมัติ
- **ตัวแก้ไข Markdown พร้อมพรีวิวแบบแบ่งครึ่งจอ** สำหรับเขียนบทความและสารานุกรม
- **ระบบจัดการแบนเนอร์โฆษณา** เลือกตำแหน่งแสดงผลและตั้งเวลาเปิด-ปิดได้
- **ปุ่มเผยแพร่ขึ้น GitHub ในคลิกเดียว** รวมทุกการเปลี่ยนแปลงเป็น Commit เดียวที่สะอาดและตรวจสอบย้อนหลังได้ตลอด

## สรุป
การรวมพลังระหว่าง Static Hosting และ Git-backed CMS ช่วยให้ทีมผู้ดูแลโฟกัสกับการสร้างเนื้อหาคุณภาพสูงและดูแลชุมชนได้อย่างเต็มที่ อ่านขั้นตอนการตั้งค่าฉบับละเอียดได้ที่ [[github-pages-cms|คู่มือระบบจัดการเนื้อหาบน GitHub Pages]]`,
      category: 'สถาปัตยกรรม & เทคนิค',
      tags: ['GitHub Pages', 'CMS', 'Web Dev', 'Static Site'],
      author: 'Naphat Starweaver',
      authorRole: 'Lead Architect',
      coverImage: './images/article-cloud-sync.jpg',
      readTimeMinutes: 5,
      featured: true,
      status: 'published',
      likes: 412,
      views: 6820,
      publishedAt: '2026-12-11',
      updatedAt: '2026-12-12',
    },
    {
      id: 'art-mod-load-order',
      slug: 'optimize-mod-load-order-zero-crash',
      title: '5 เทคนิคจัดลำดับการโหลดมอดให้ลื่นไหล ลดอาการแครช และเปิดโปรแกรมไวขึ้น 2 เท่า',
      excerpt:
        'ลงมอดเยอะแล้วเฟรมตกหรือเปิดไม่ขึ้น? รวมหลักการจัด Load Order ที่ถูกต้อง การตั้งค่า StarForge Engine และการตรวจเช็กมอดขัดแย้งกันอย่างมืออาชีพ',
      content: `## ปัญหายอดฮิตของคนลงมอดเยอะ

หลายคนติดตั้งมอดมากกว่า 20 ตัวพร้อมกันแล้วพบอาการกระตุกหรือโปรแกรมปิดตัวกะทันหัน สาเหตุกว่า 80% ไม่ได้เกิดจากมอดเสีย แต่เกิดจาก **ลำดับการโหลด (Load Order)** และการทับซ้อนของไฟล์ทรัพยากร

## 5 เทคนิคที่ทำตามได้ทันที

### 1. วางมอดเร่งประสิทธิภาพไว้ลำดับแรกเสมอ
มอดกลุ่มเอนจิน เช่น **StarForge Performance Engine** ควรโหลดก่อนมอดอื่นเพื่อให้จัดการหน่วยความจำตั้งแต่เฟรมแรก

### 2. วางมอด UI และ Shader ไว้ช่วงท้าย
มอดอย่าง **Astralia Prism UI** และ **Celestial Aurora Shaders** ควรอยู่ด้านล่างของรายการเพื่อให้การทับพื้นผิวและการตั้งค่าแสงแสดงผลครบถ้วน

### 3. ตรวจสอบเวอร์ชันความเข้ากันได้ (Compatibility)
เช็กป้ายเวอร์ชัน เช่น \`Core 3.2\` ทุกครั้งก่อนติดตั้ง เพื่อหลีกเลี่ยงการเรียก API เก่าที่ถูกยกเลิกไปแล้ว

### 4. ใช้โปรไฟล์แยกชุดมอดใน Launcher v3.2
สร้างโปรไฟล์แยก เช่น "โปรไฟล์กราฟิกสวย" และ "โปรไฟล์เล่นออนไลน์ลื่นๆ" เพื่อสลับใช้งานได้ในคลิกเดียว

### 5. เช็กค่า SHA-256 หลังดาวน์โหลด
หากไฟล์โหลดมาไม่สมบูรณ์อาจทำให้โปรแกรมค้างระหว่างเปิด การตรวจ SHA-256 ช่วยตัดปัญหานี้ได้ทันที`,
      category: 'คู่มือ & ทิปส์',
      tags: ['Modding', 'Performance', 'Optimization', 'Guide'],
      author: 'Pimchanok Tech',
      authorRole: 'Community Editor',
      coverImage: './images/mod-starforge-core.jpg',
      readTimeMinutes: 4,
      featured: false,
      status: 'published',
      likes: 289,
      views: 5140,
      publishedAt: '2026-12-07',
      updatedAt: '2026-12-07',
    },
    {
      id: 'art-day-night-design',
      slug: 'designing-sky-blue-day-night-interface',
      title: 'เบื้องหลังงานออกแบบธีมฟ้า น้ำเงิน ขาว: สร้างโหมดกลางวัน-กลางคืนให้อ่านสบายตาทั้งวัน',
      excerpt:
        'เจาะลึกการเลือกคู่สี Contrast การไล่เฉดท้องฟ้า และการจัดวางองค์ประกอบใน Astralia Connect ที่ให้ความรู้สึกโปร่งโล่งในเวลากลางวันและนุ่มลึกในเวลากลางคืน',
      content: `## แรงบันดาลใจจากท้องฟ้าและหอดูดาว

โจทย์หลักของ **Astralia Connect** คือการสร้างเอกลักษณ์สี **ฟ้า (Sky Blue) - น้ำเงิน (Royal Blue) - ขาว (Pure White)** ที่ดูสะอาด ทันสมัย และใช้งานได้ยาวนานโดยไม่ล้าสายตา

## หลักการออกแบบ 2 โหมดอย่างสมดุล

- **โหมดกลางวัน (Day Mode)**: ใช้พื้นหลังสีขาวอมฟ้าอ่อน \`#F8FBFF\` คู่กับการ์ดสีขาวบริสุทธิ์ \`#FFFFFF\` และเส้นขอบสีฟ้าใส ช่วยให้ตัวอักษรภาษาไทยสีกรมท่าเข้มอ่านคมชัดทุกขนาด
- **โหมดกลางคืน (Night Mode)**: หลีกเลี่ยงสีดำสนิทที่ตัดกับตัวอักษรแรงเกินไป แต่เลือกใช้สีกรมท่าท้องฟ้ายามค่ำ \`#060E1F\` และการ์ดสีน้ำเงินลึก \`#102240\` ตัดด้วยแสงไฮไลต์สีฟ้าสกาย \`#38BDF8\`

> คุณสามารถทดลองสลับโหมดกลางวัน/กลางคืนได้ทุกเมื่อจากปุ่มพระอาทิตย์/พระจันทร์บริเวณแถบนำทางด้านบน!`,
      category: 'งานออกแบบ UI/UX',
      tags: ['UI Design', 'Dark Mode', 'Color Theory', 'Accessibility'],
      author: 'Naphat Starweaver',
      authorRole: 'Lead UI Architect',
      coverImage: './images/mod-prism-ui.jpg',
      readTimeMinutes: 3,
      featured: false,
      status: 'published',
      likes: 234,
      views: 3780,
      publishedAt: '2026-12-02',
      updatedAt: '2026-12-03',
    },
    {
      id: 'art-aurora-tuning',
      slug: 'aurora-shader-performance-guide',
      title: 'คู่มือปรับแต่ง Celestial Aurora Shaders ให้ภาพสวยคมกริบพร้อมเฟรมเรตลื่นบนการ์ดจอระดับกลาง',
      excerpt:
        'แจกสูตรตั้งค่า Shadow Cascade, Volumetric Clouds และ Water Reflection ที่ช่วยดึงความสวยงามของแสงเหนือออกมาได้เต็มที่โดยไม่ทำให้เครื่องร้อน',
      content: `## ปรับไม่กี่จุด ภาพสวยขึ้นแถม FPS พุ่ง

หลายคนคิดว่าการเปิด Shader แสงเหนือจำเป็นต้องใช้การ์ดจอระดับท็อปเท่านั้น แต่ในเวอร์ชัน **3.1.2** คุณสามารถปรับค่าพารามิเตอร์เพียง 4 จุดเพื่อให้ได้ภาพสวยระดับภาพยนตร์บนการ์ดจอระดับกลาง

### ตารางค่าแนะนำ (Balanced Sweet Spot)
| พารามิเตอร์ | ค่าเริ่มต้น Ultra | ค่าแนะนำ Balanced | ผลต่อ FPS |
| --- | --- | --- | --- |
| Shadow Map Size | 4096 | **2048** | +18% FPS |
| Aurora Ray Steps | 64 | **32** | +14% FPS |
| Water Reflection | Full Mesh | **Screen-Space High** | +12% FPS |
| Bloom Intensity | 1.0 | **0.65** | คมชัดขึ้น ลดแสงฟุ้ง |

ลองนำค่าเหล่านี้ไปปรับใช้แล้วแชร์ภาพสกรีนช็อตสวยๆ ในชุมชน Astralia Connect กันได้เลย!`,
      category: 'กราฟิก & รีวิว',
      tags: ['Shaders', 'Graphics', 'Tutorial', 'Aurora'],
      author: 'Kanya Lumina',
      authorRole: 'Graphics Engineer',
      coverImage: './images/mod-aurora-shaders.jpg',
      readTimeMinutes: 4,
      featured: false,
      status: 'published',
      likes: 356,
      views: 4920,
      publishedAt: '2026-11-26',
      updatedAt: '2026-11-28',
    },
  ],
  resources: [
    {
      id: 'res-mod-template',
      title: 'Astralia Mod Starter Template',
      description: 'เทมเพลตโปรเจกต์เริ่มต้นสำหรับสร้างมอดพร้อม manifest.json v2 และสคริปต์แพ็กไฟล์อัตโนมัติ',
      url: 'https://github.com/astralia-connect',
      category: 'tool',
      badge: 'GitHub Template',
      icon: 'code',
      featured: true,
      active: true,
    },
    {
      id: 'res-discord',
      title: 'Discord ชุมชน Astralia Connect',
      description: 'ห้องพูดคุยแลกเปลี่ยน แจ้งบั๊ก โชว์ผลงานมอด และรับความช่วยเหลือจากทีมงาน',
      url: 'https://discord.gg/astralia-connect',
      category: 'community',
      badge: 'ออนไลน์ 24 ชม.',
      icon: 'message',
      featured: true,
      active: true,
    },
    {
      id: 'res-sdk-docs',
      title: 'คู่มือ Astralia Core SDK & API',
      description: 'เอกสารอ้างอิงสำหรับนักพัฒนาที่ต้องการสร้างปลั๊กอินหรือเชื่อมต่อข้อมูลกับ Launcher',
      url: '#/encyclopedia/manifest-schema-v2',
      category: 'guide',
      badge: 'เอกสารเทคนิค',
      icon: 'compass',
      featured: true,
      active: true,
    },
    {
      id: 'res-verify-tool',
      title: 'คู่มือตรวจสอบความปลอดภัยไฟล์ SHA-256',
      description: 'เรียนรู้วิธีตรวจสอบไฟล์มอดและโปรแกรมที่ดาวน์โหลดให้ปลอดภัยก่อนใช้งานจริง',
      url: '#/encyclopedia/sha256-integrity',
      category: 'guide',
      badge: 'ความปลอดภัย',
      icon: 'shield',
      featured: false,
      active: true,
    },
    {
      id: 'res-partner-mirror',
      title: 'Astralia Global Mirror Network',
      description: 'เครือข่ายโฮสต์ไฟล์สำรองผ่าน GitHub Releases เพื่อการดาวน์โหลดที่รวดเร็วทั่วโลก',
      url: '#/updates',
      category: 'partner',
      badge: 'พันธมิตรโฮสติ้ง',
      icon: 'globe',
      featured: false,
      active: true,
    },
    {
      id: 'res-quick-admin',
      title: 'ศูนย์ควบคุมผู้ดูแลระบบ (Admin CMS)',
      description: 'เข้าถึงเครื่องมืออัพโหลดมอด เผยแพร่อัพเดท จัดการโฆษณา สารานุกรม และซิงค์ GitHub',
      url: '#/admin',
      category: 'tool',
      badge: 'สำหรับแอดมิน',
      icon: 'zap',
      featured: false,
      active: true,
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'เว็บไซต์ Astralia Connect โฮสต์บน GitHub Pages อย่างไร และฟรีจริงหรือไม่?',
      answer:
        'ใช่ครับ เว็บไซต์ออกแบบเป็น Static Web Application ที่โฮสต์ฟรีผ่าน GitHub Pages พร้อมไฟล์ .github/workflows/deploy.yml สำหรับ Build และ Deploy อัตโนมัติทุกครั้งที่มีการอัพเดทข้อมูลหรือโค้ด',
      category: 'โฮสติ้ง & GitHub',
      order: 1,
      active: true,
    },
    {
      id: 'faq-2',
      question: 'ผู้ดูแลระบบสามารถอัพโหลดมอด แก้ไขบทความ หรือเพิ่มโฆษณาผ่านหน้าเว็บได้อย่างไร?',
      answer:
        'ผู้ดูแลสามารถเข้าสู่หน้า /admin เพื่อจัดการมอด อัพเดทโปรแกรม แบนเนอร์โฆษณา สารานุกรม บทความ และตั้งค่าเว็บได้ทันที หากเชื่อมต่อ GitHub Personal Access Token ระบบจะสามารถกดปุ่ม "เผยแพร่ขึ้น GitHub" เพื่อ Commit ข้อมูลและไฟล์เข้า Repository ได้ในคลิกเดียว',
      category: 'ผู้ดูแลระบบ',
      order: 2,
      active: true,
    },
    {
      id: 'faq-3',
      question: 'หากต้องการอัพโหลดไฟล์มอดขนาดใหญ่ (เกิน 25 MB) ควรทำอย่างไร?',
      answer:
        'สำหรับไฟล์ขนาดเล็ก (รูปภาพหรือมอดขนาดไม่เกิน ~10 MB) สามารถอัพโหลดเข้า GitHub Repository ผ่านแผงผู้ดูแลได้โดยตรง ส่วนไฟล์ขนาดใหญ่แนะนำให้อัพโหลดผ่าน GitHub Releases (รองรับได้ถึง 2 GB ต่อไฟล์ฟรี) แล้วนำลิงก์ดาวน์โหลดมาใส่ในฟอร์มมอดพร้อมค่า SHA-256',
      category: 'การอัพโหลดมอด',
      order: 3,
      active: true,
    },
    {
      id: 'faq-4',
      question: 'ผู้เยี่ยมชมต้องสมัครสมาชิกก่อนดาวน์โหลดมอดหรืออ่านสารานุกรมหรือไม่?',
      answer:
        'ไม่ต้องสมัครสมาชิกครับ ผู้เยี่ยมชมสามารถค้นหา ดาวน์โหลดมอด อ่านสารานุกรม บทความ กดถูกใจ และบันทึกรายการโปรด (Bookmark) ไว้ในเบราว์เซอร์ได้ทันทีฟรีทุกฟีเจอร์',
      category: 'ผู้เยี่ยมชม',
      order: 4,
      active: true,
    },
    {
      id: 'faq-5',
      question: 'สามารถสลับโหมดกลางวันและโหมดกลางคืนได้ตรงไหน?',
      answer:
        'คลิกไอคอนพระอาทิตย์/พระจันทร์บนแถบนำทางด้านบนขวา (หรือในแถบด้านบนของหน้าผู้ดูแลระบบ) ระบบจะจดจำค่าที่เลือกไว้ให้โดยอัตโนมัติในครั้งถัดไป',
      category: 'การใช้งานทั่วไป',
      order: 5,
      active: true,
    },
  ],
  statuses: [
    {
      id: 'st-pages',
      name: 'GitHub Pages Web Portal',
      description: 'ระบบให้บริการหน้าเว็บและไฟล์เนื้อหา Static หลัก',
      status: 'operational',
      uptime: '99.98%',
      updatedAt: '2026-12-14',
    },
    {
      id: 'st-cdn',
      name: 'Mod & Release Download Mirror',
      description: 'โหนดกระจายไฟล์ดาวน์โหลดมอดและตัวติดตั้งโปรแกรม',
      status: 'operational',
      uptime: '99.95%',
      updatedAt: '2026-12-14',
    },
    {
      id: 'st-sync',
      name: 'GitHub CMS Sync Engine',
      description: 'ระบบเชื่อมต่อ GitHub API สำหรับเผยแพร่เนื้อหาจากหน้าแอดมิน',
      status: 'operational',
      uptime: '99.99%',
      updatedAt: '2026-12-14',
    },
    {
      id: 'st-search',
      name: 'Instant Global Search Index',
      description: 'ดัชนีค้นหาด่วน (Ctrl+K) ครอบคลุมมอด สารานุกรม และบทความ',
      status: 'operational',
      uptime: '100.0%',
      updatedAt: '2026-12-14',
    },
  ],
  announcements: [
    {
      id: 'ann-1',
      title: 'เปิดตัว Astralia Connect พอร์ทัลโฉมใหม่ พร้อมธีมฟ้า-น้ำเงิน-ขาวและระบบจัดการแอดมินบน GitHub',
      body: 'ยินดีต้อนรับสู่เวอร์ชันใหม่ล่าสุด! รองรับทั้งโหมดกลางวันและกลางคืน ค้นหาทั้งเว็บด้วย Ctrl+K พร้อมระบบอัพโหลดมอด อัพเดทโปรแกรม โฆษณา สารานุกรม และบทความครบในที่เดียว',
      type: 'release',
      date: '2026-12-14',
      pinned: true,
      active: true,
      linkUrl: '#/updates',
      linkLabel: 'ดูรายละเอียดอัพเดท',
    },
    {
      id: 'ann-2',
      title: 'กิจกรรมประกวดสร้างมอด Astralia Winter Jam 2026',
      body: 'ส่งผลงานมอดในหมวด UI, แสงเงา หรือเครื่องมือเสริมภายในสิ้นเดือนธันวาคมนี้ เพื่อรับตำแหน่ง Featured Spotlight บนหน้าแรกของ Astralia Connect',
      type: 'event',
      date: '2026-12-09',
      pinned: false,
      active: true,
      linkUrl: '#/mods',
      linkLabel: 'ดูคลังมอดทั้งหมด',
    },
  ],
};
