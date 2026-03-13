import { PrismaClient, TourType, ThaiRegion, ThaiProvince, TourCategory } from '@prisma/client';

const prisma = new PrismaClient();

const toursData = [
    // =================== ภาคกลาง ===================
    {
        name: "OneDayTrip สวนผึ้ง บ้านหอมเทียน ฟาร์มแกะ",
        description: "เที่ยวภาคกลาง จังหวัดราชบุรี ตลาดน้ำโอ๊ะป่อย ฟาร์มแกะ ตลาดน้ำเวเนโต้ บ้านหอมเทียน องค์เจดีย์พระธาตุตกน้ำมัน แม่กำปองสวนผึ้ง",
        price: 1200,
        duration: "1 วัน",
        location: "สวนผึ้ง, ราชบุรี",
        images: [
            "https://images.unsplash.com/photo-1537953391147-f459c0ec2ad1",
            "https://images.unsplash.com/photo-1542640244-7e672d6cb466",
            "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a"
        ],
        highlights: ["Scenery resort & farm ถ่ายรูป + ให้อาหารแกะ", "บ้านหอมเทียน", "Moai Coffee", "วัดหนองหมี เจดีย์พระธาตุตกน้ำมัน"],
        included: [],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.NATURE,
        province: ThaiProvince.RATCHABURI,
        region: ThaiRegion.CENTRAL,
        startTime: "07:00",
        endTime: "17:00"
    },
    {
        name: "แพ็คเกจทัวร์ราชบุรี ศาลหลักเมือง ศาลเจ้าแม่บ้านโป่ง",
        description: "สักการะสิ่งศักดิ์สิทธิ์ เส้นทางมังกร จังหวัดราชบุรี ศูนย์กลางในด้านอุตสาหกรรมแปรรูปสินค้า เกษตรและการปศุสัตว์ของประเทศ",
        price: 925, // 3700 / 4 persons
        duration: "1 วัน",
        location: "ราชบุรี",
        images: [
            "https://images.unsplash.com/photo-1563492065599-3520f775eeed",
            "https://images.unsplash.com/photo-1528181304800-259b08848526",
            "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57"
        ],
        highlights: ["ศาลหลักเมืองราชบุรี", "ศาลเจ้าพ่อกวนอู", "วัดหนองหอย", "ศาลเจ้าแม่บ้านโป่ง", "ศาลเจ้าพ่อเสือ"],
        included: ["อาหารเช้าแบบ SNACK BOX", "รถตู้ 9 ที่นั่ง"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.CULTURAL,
        province: ThaiProvince.RATCHABURI,
        region: ThaiRegion.CENTRAL,
        minPeople: 4,
        startTime: "07:00",
        endTime: "18:30"
    },
    {
        name: "ทัวร์ชมวัดอยุธยาพร้อมไกด์พิเศษ พร้อมอาหารกลางวัน",
        description: "ทัวร์ชมวัดพร้อมไกด์พิเศษ พร้อมอาหารกลางวัน สำรวจสถานที่ทางประวัติศาสตร์",
        price: 880,
        duration: "7 ชั่วโมง",
        location: "พระนครศรีอยุธยา",
        images: [
            "https://images.unsplash.com/photo-1561710959-1e3c8bc2c730",
            "https://images.unsplash.com/photo-1524249826372-e5c8e3ca364e",
            "https://images.unsplash.com/photo-1558223637-299f2e7c4f1c"
        ],
        highlights: ["วัดไชยวัฒนาราม", "วัดโลกยาสุทา", "วัดพระศรีสันเพชร", "วัดมหาธาตุ"],
        included: ["อาหารกลางวัน", "ไกด์นำเที่ยวสด"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.HISTORICAL,
        province: ThaiProvince.PHRA_NAKHON_SI_AYUTTHAYA,
        region: ThaiRegion.CENTRAL
    },
    {
        name: "ท่องเที่ยวชมวัดอยุธยาด้วยเรือแฮกเกอร์คราฟท์สุดหรู",
        description: "สัมผัสเสน่ห์ของอยุธยาจากผืนน้ำอันสงบด้วยการล่องเรือ Hacker Craft แวะชมวัดธรรมาราม วัดกษัตราธิราชวรวิหาร และวัดไชยวัฒนาราม",
        price: 2152,
        duration: "45 นาที",
        location: "พระนครศรีอยุธยา",
        images: [
            "https://images.unsplash.com/photo-1553531384-cc64ac80f931",
            "https://images.unsplash.com/photo-1519046904884-53103b34b206",
            "https://images.unsplash.com/photo-1561710959-1e3c8bc2c730"
        ],
        highlights: ["ล่องเรือ Hacker Craft", "วัดธรรมาราม", "เจดีย์ศรีสุริโยทัย", "วัดไชยวัฒนาราม"],
        included: ["ท่องเที่ยวด้วยเรือ 45 นาที", "อาหารและเครื่องดื่ม", "บริการรับส่งไป-กลับ", "บรรยายสดบนเรือ"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.HISTORICAL,
        province: ThaiProvince.PHRA_NAKHON_SI_AYUTTHAYA,
        region: ThaiRegion.CENTRAL
    },
    {
        name: "ทัวร์ปั่นจักรยานอยุธยาพร้อมไกด์นำเที่ยว",
        description: "ออกเดินทางสู่การผจญภัยด้วยการปั่นจักรยานผ่านอยุธยา เลาะผ่านตลาดท้องถิ่นที่คึกคัก นั่งเรืออย่างสงบริมแม่น้ำ",
        price: 1954,
        duration: "1 วัน",
        location: "พระนครศรีอยุธยา",
        images: [
            "https://images.unsplash.com/photo-1553531589-73fbba91af53",
            "https://images.unsplash.com/photo-1549448873-1f1966a3ea0d",
            "https://images.unsplash.com/photo-1528181304800-259b08848526"
        ],
        highlights: ["พระพุทธไสยาสน์หลวงพ่อโลกาสุทธา", "ทางที่สวยงามริมฝั่งตะวันตกของแม่น้ำเจ้าพระยา", "วัดไชยวัฒนาราม"],
        included: ["จักรยานและหมวกกันน็อก", "การข้ามเรือ", "ค่าเข้าชมวัดมหาธาตุ วัดพระศรีสรรเพชญ์ และวัดไชยวัฒนาราม", "อาหารกลางวันแบบไทย", "ประกันภัย"],
        excluded: ["ค่าทิปสำหรับไกด์", "บริการรับส่งไป-กลับ (ซื้อหน้างาน)"],
        type: TourType.ONE_DAY,
        category: TourCategory.ADVENTURE,
        province: ThaiProvince.PHRA_NAKHON_SI_AYUTTHAYA,
        region: ThaiRegion.CENTRAL
    },
    {
        name: "กาญจนบุรี วัดถ้ำเสือ ถ้ำกระแซ สะพานข้ามแม่น้ำแคว 2 วัน 1 คืน",
        description: "ท่องเที่ยว ถ้ำกระแซ เป็นจุดที่สวยที่สุด และอันตรายที่สุดของเส้นทางรถไฟสายกรุงเทพฯ - น้ำตก หรือ ที่เรียกกันว่าเส้นทางรถไฟสายมรณะ",
        price: 3900,
        duration: "2 วัน 1 คืน",
        location: "กาญจนบุรี",
        images: [
            "https://images.unsplash.com/photo-1598460517592-80dc48e77868",
            "https://images.unsplash.com/photo-1547348983-500eccc2b1ec",
            "https://images.unsplash.com/photo-1610996884635-43a9c7b8c7fc"
        ],
        highlights: ["วัดถ้ำเสือ", "ต้นจามจุรียักษ์", "ถ้ำกระแซ", "สะพานข้ามแม่น้ำแคว", "ที่พักแพริมน้ำ"],
        included: ["อาหาร 5 มื้อ"],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.NATURE,
        province: ThaiProvince.KANCHANABURI,
        region: ThaiRegion.CENTRAL
    },
    {
        name: "กาญจนบุรี ต้นจามจุรียักษ์ ปราสาทเมืองสิงห์ 2 วัน 1 คืน",
        description: "เที่ยวภาคกลาง จังหวัดกาญจนบุรี ต้นจามจุรียักษ์ / Village Farm / ปราสาทเมืองสิงห์ / ถ้ำพุหว้า / Ume Cafe / Banana Farm / วอนแดซองเกาหลีทิพย์",
        price: 3900,
        duration: "2 วัน 1 คืน",
        location: "กาญจนบุรี",
        images: [
            "https://images.unsplash.com/photo-1610996884635-43a9c7b8c7fc",
            "https://images.unsplash.com/photo-1598460517592-80dc48e77868",
            "https://images.unsplash.com/photo-1528181304800-259b08848526"
        ],
        highlights: ["วอน-แด-ซอง เกาหลีทิพย์", "อุทยานประวัติศาสตร์เมืองสิงห์", "ถ้ำพุหว้า", "Banana Farm", "U&ME Cafe"],
        included: ["Set box อาหารเช้า", "อาหาร 3 มื้อ"],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.HISTORICAL,
        province: ThaiProvince.KANCHANABURI,
        region: ThaiRegion.CENTRAL
    },
    {
        name: "กาญจนบุรี อีต่อง สังขละบุรี 3 วัน 2 คืน",
        description: "วิวเนินช้างศึก / วิวเนินเสาธง / น้ำตกจ๊อกกระดิ่น / เหมืองแร่สมศักดิ์ / สะพานมอญ / เจดีย์พุทธคยา / วัดวังก์วิเวการาม / ต้นจามจุรียักษ์ / มีนาคาเฟ่ / วัดถ้ำเสือ",
        price: 4990,
        duration: "3 วัน 2 คืน",
        location: "อีต่อง, สังขละบุรี",
        images: [
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3",
            "https://images.unsplash.com/photo-1542640244-7e672d6cb466",
            "https://images.unsplash.com/photo-1547348983-500eccc2b1ec"
        ],
        highlights: ["สะพานมอญ", "เหมืองแร่สมศักดิ์", "น้ำตกจ๊อกกระดิ่น", "เขาช้างเผือก"],
        included: [],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.NATURE,
        province: ThaiProvince.KANCHANABURI,
        region: ThaiRegion.CENTRAL
    },
    {
        name: "แพ็คเก็จยกก๊วน ล่องแพเที่ยวกาญจนบุรี ทะเลเผา",
        description: "แพ็คเก็จยกก๊วน สนุกยกแก๊ง ล่องแพเที่ยวกาญจนบุรีซีฟู้ด ทะเลเผา นั่งรถไฟ ขี่ช้าง แอดเวนเจอร์สนุก ล่องแพเปียก เมืองมัลลิกา ร.ศ.๑๒๔",
        price: 1550, // ใช้ราคา 1550 เป็นค่าเบื้องต้น
        duration: "2 วัน 1 คืน",
        location: "กาญจนบุรี",
        images: [
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3",
            "https://images.unsplash.com/photo-1598460517592-80dc48e77868",
            "https://images.unsplash.com/photo-1558223637-299f2e7c4f1c"
        ],
        highlights: ["ล่องแพ", "ทะเลเผาบุฟเฟต์หมูกระทะ", "ถ้ำกระแซ", "ขี่ช้างแอดเวนเจอร์"],
        included: ["อาหาร 3 มื้อ"],
        excluded: ["ค่าบัตรชม แม่ชีลอยน้ำ", "ค่ารถสองแถว"],
        type: TourType.PACKAGE,
        category: TourCategory.RELAXING,
        province: ThaiProvince.KANCHANABURI,
        region: ThaiRegion.CENTRAL,
        minPeople: 6,
        maxPeople: 15
    },

    // =================== ภาคเหนือ ===================
    {
        name: "ลำปาง กาดกองต้า พระธาตุลำปางหลวง 3 วัน 1 คืน",
        description: "เที่ยวภาคเหนือ วัดเฉลิมพระเกียรติพระจอมเกล้าราชานุสรณ์ อช.แจ้ซ้อน สถานีรถไฟลำปาง กาดกองต้า บ้านเสานัก พิพิธภัณฑ์ธนบดี พระธาตุลำปางหลวง",
        price: 4900,
        duration: "3 วัน 1 คืน",
        location: "ลำปาง",
        images: [
            "https://images.unsplash.com/photo-1522851608674-8d96b997c65c",
            "https://images.unsplash.com/photo-1551206127-187515fc66cd",
            "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57"
        ],
        highlights: ["วัดเฉลิมพระเกียรติพระจอมเกล้าราชานุสรณ์", "อุทยานแห่งชาติแจ้ซ้อน", "กาดกองต้า", "พระธาตุลำปางหลวง"],
        included: ["อาหาร 3 มื้อ"],
        excluded: ["ค่าอาบน้ำแร่ที่อุทยานแห่งชาติแจ้ซ้อน"],
        type: TourType.PACKAGE,
        category: TourCategory.CULTURAL,
        province: ThaiProvince.LAMPANG,
        region: ThaiRegion.NORTH
    },
    {
        name: "ลำปาง & ลำพูน: ทัวร์เมืองมรดกแห่งล้านนา 1 วัน",
        description: "นั่งรถชมวิวสวย ๆ ระหว่างทางไปยังจังหวัดลำปาง แวะวัดพระแก้วดอนเต้า กำแพงเมืองโบราณ วัดพระธาตุลำปางหลวง และเดินทางไปลำพูน",
        price: 1500,
        duration: "1 วัน",
        location: "ลำปาง, ลำพูน",
        images: [
            "https://images.unsplash.com/photo-1551206127-187515fc66cd",
            "https://images.unsplash.com/photo-1522851608674-8d96b997c65c",
            "https://images.unsplash.com/photo-1563492065599-3520f775eeed"
        ],
        highlights: ["วัดพระแก้วดอนเต้า", "วัดพระธาตุลำปางหลวง", "วัดพระธาตุหริภุญชัย", "วัดจามเทวี"],
        included: [],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.HISTORICAL,
        province: ThaiProvince.LAMPANG,
        region: ThaiRegion.NORTH
    },
    {
        name: "Unseen เที่ยวลำปาง วัดพระบาทปู่ผาแดง & น้ำพุร้อนแจ้ซ้อน",
        description: "Unseen เที่ยวลำปาง วัดเฉลิมพระเกียรติพระจอมเกล้าราชานุสรณ์ (วัดพระบาทปู่ผาแดง) อุทยานแห่งชาติแจ้ซ้อน กาดทุ่งเกวียน รสรับจากเชียงใหม่",
        price: 5350,
        duration: "1 วัน",
        location: "แจ้ห่ม, ลำปาง",
        images: [
            "https://images.unsplash.com/photo-1528181304800-259b08848526",
            "https://images.unsplash.com/photo-1558223637-299f2e7c4f1c",
            "https://images.unsplash.com/photo-1522851608674-8d96b997c65c"
        ],
        highlights: ["เจดีย์ลอยฟ้า วัดพระบาทปู่ผาแดง", "ลวกไข่ออนเซ็น บ่อน้ำพุร้อนแจ้ซ้อน", "กาดทุ่งเกวียน"],
        included: ["อาหารกลางวัน", "รถรับส่งจากเชียงใหม่หรือลำปาง"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.NATURE,
        province: ThaiProvince.LAMPANG,
        region: ThaiRegion.NORTH,
        minPeople: 2
    },
    {
        name: "ทัวร์ดอยอินทนนท์ - สูงสุดแดนสยาม",
        description: "ยอดดอยอินทนนท์, เส้นทางศึกษาธรรมชาติอ่างกา, พระมหาธาตุนภเมทนีดล-นภพลภูมิสิริ, สถานีเกษตรหลวงอินทนนท์, หมู่บ้านแม่กลางหลวง, น้ำตกวชิรธาร",
        price: 1200,
        duration: "1 วัน",
        location: "ดอยอินทนนท์, เชียงใหม่",
        images: [
            "https://images.unsplash.com/photo-1552084117-56a98a9ecadd",
            "https://images.unsplash.com/photo-1584286595398-a59f21d313f5",
            "https://images.unsplash.com/photo-1528181304800-259b08848526"
        ],
        highlights: ["จุดสูงสุดของประเทศไทย ความสูง 2,565 เมตร", "เดินศึกษาธรรมชาติเส้นทางอ่างกา", "หมู่บ้านแม่กลางหลวง", "น้ำตกวชิรธาร"],
        included: ["รถรับ-ส่ง", "ค่าเข้าอุทยานฯ", "มัคคุเทศก์ดูแล", "อาหารกลางวัน"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.NATURE,
        province: ThaiProvince.CHIANG_MAI,
        region: ThaiRegion.NORTH,
        startTime: "08:30",
        endTime: "17:00"
    },
    {
        name: "ทริปม่อนแจ่ม - สวนดอกไม้ & แอดเวนเจอร์",
        description: "ยอดม่อนแจ่ม, สวนดอกไม้ยิ่งยง, ม่อนแจ่มสไลเดอร์ (ฟอร์มูล่าม้ง), โป่งแยง จังเกิ้ล โคสเตอร์, สวนพฤกษศาสตร์สมเด็จพระนางเจ้าสิริกิติ์",
        price: 1300,
        duration: "1 วัน",
        location: "ม่อนแจ่ม, เชียงใหม่",
        images: [
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3",
            "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57",
            "https://images.unsplash.com/photo-1565018939202-27fd39538685"
        ],
        highlights: ["ทุ่งดอกไม้สวนยิ่งยง", "ม่อนแจ่มสไลเดอร์", "โป่งแยง จังเกิ้ล โคสเตอร์", "เดินสะพานลอยฟ้า Canopy Walkway"],
        included: ["รถรับ-ส่ง", "ค่าธรรมเนียมสถานที่"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.ADVENTURE,
        province: ThaiProvince.CHIANG_MAI,
        region: ThaiRegion.NORTH,
        startTime: "08:30",
        endTime: "17:00"
    },
    {
        name: "ทริปไหว้พระดอยสุเทพ - ชมวัดอุโมงค์",
        description: "วัดพระธาตุดอยสุเทพราชวรวิหาร, วัดอุโมงค์ (สวนพุทธธรรม), วัดเจดีย์หลวงวรวิหาร, อนุสาวรีย์สามกษัตริย์",
        price: 800,
        duration: "1 วัน",
        location: "ตัวเมือง, เชียงใหม่",
        images: [
            "https://images.unsplash.com/photo-1584286595398-a59f21d313f5",
            "https://images.unsplash.com/photo-1565018939202-27fd39538685",
            "https://images.unsplash.com/photo-1522851608674-8d96b997c65c"
        ],
        highlights: ["วัดพระธาตุดอยสุเทพ", "วัดอุโมงค์ 700 ปี", "วัดเจดีย์หลวง", "อนุสาวรีย์สามกษัตริย์"],
        included: ["รถรับ-ส่ง", "ค่าเข้าชมสถานที่สำหรับคนไทย", "มัคคุเทศก์ดูแล"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.CULTURAL,
        province: ThaiProvince.CHIANG_MAI,
        region: ThaiRegion.NORTH,
        startTime: "08:30",
        endTime: "16:00"
    },
    {
        name: "แพ็กเกจเชียงใหม่ 3 วัน 2 คืน The North Classic",
        description: "ต้อนรับสู่เชียงใหม่, นิมมานเหมินท์, เชียงใหม่ไนท์ซาฟารี, พิชิตยอดดอยอินทนนท์, นมัสการพระธาตุดอยสุเทพ, ตลาดวโรรส",
        price: 4500,
        duration: "3 วัน 2 คืน",
        location: "เชียงใหม่",
        images: [
            "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57",
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3",
            "https://images.unsplash.com/photo-1528181304800-259b08848526"
        ],
        highlights: ["เชียงใหม่ไนท์ซาฟารี", "พิชิตยอดดอยอินทนนท์", "สวนดอกไม้เมืองหนาว", "วัดพระธาตุดอยสุเทพ"],
        included: ["ที่พัก 2 คืน", "รถรับส่งสนามบิน", "ทัวร์นำเที่ยว", "อาหารตามโปรแกรม"],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.RELAXING,
        province: ThaiProvince.CHIANG_MAI,
        region: ThaiRegion.NORTH
    },
    {
        name: "แพ็กเกจเชียงใหม่ 3 วัน 2 คืน Slow Life Mae Kampong",
        description: "หมู่บ้านแม่กำปอง, น้ำตกแม่กำปอง, ระเบียงวิว, The Giant Chiang Mai, ย่านนิมมานเหมินท์ วัดอุโมงค์ ตลาดวโรรส",
        price: 5500,
        duration: "3 วัน 2 คืน",
        location: "แม่กำปอง, เชียงใหม่",
        images: [
            "https://images.unsplash.com/photo-1552084117-56a98a9ecadd",
            "https://images.unsplash.com/photo-1565018939202-27fd39538685",
            "https://images.unsplash.com/photo-1584286595398-a59f21d313f5"
        ],
        highlights: ["หมู่บ้านและน้ำตกแม่กำปอง", "The Giant Chiang Mai คาเฟ่บนต้นไม้ยักษ์", "ย่านนิมมานเหมินท์", "วัดอุโมงค์"],
        included: ["ที่พักแม่กำปอง 1 คืน", "ที่พักเชียงใหม่ 1 คืน", "รถรับส่งส่วนตัว", "อาหารตามโปรแกรม"],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.NATURE,
        province: ThaiProvince.CHIANG_MAI,
        region: ThaiRegion.NORTH
    },

    // =================== ภาคใต้ ===================
    {
        name: "ทัวร์ทะเลกระบี่ 4 เกาะ-ทะเลแหวก สปีดโบ๊ท",
        description: "ทัวร์ 4 เกาะ ทะเลแหวก เกาะทับ เกาะหม้อ เกาะไก่ เกาะปอดะ ถ้ำพระนาง",
        price: 1100,
        duration: "1 วัน",
        location: "กระบี่",
        images: [
            "https://images.unsplash.com/photo-1549448873-1f1966a3ea0d",
            "https://images.unsplash.com/photo-1553531589-73fbba91af53",
            "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a"
        ],
        highlights: ["ปรากฏการณ์ทรายเชื่อม 3 เกาะ", "เกาะไก่", "เกาะปอดะ", "ถ้ำพระนาง"],
        included: ["รถรับส่งจากโรงแรม", "อาหารมื้อเที่ยง"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.NATURE,
        province: ThaiProvince.KRABI,
        region: ThaiRegion.SOUTH,
        startTime: "08:30",
        endTime: "15:00"
    },
    {
        name: "ทริปกระบี่ สระมรกต - น้ำตกร้อน - วัดถ้ำเสือ",
        description: "สัมผัสธรรมชาติป่าเขตร้อน แช่ตัวในอ่างอาบน้ำธรรมชาติ เดินป่า พักเล่นน้ำในสระมรกต และไหว้พระวัดถ้ำเสือ",
        price: 1200,
        duration: "1 วัน",
        location: "คลองท่อม, กระบี่",
        images: [
            "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a",
            "https://images.unsplash.com/photo-1549448873-1f1966a3ea0d",
            "https://images.unsplash.com/photo-1553531589-73fbba91af53"
        ],
        highlights: ["น้ำตกร้อน", "สระมรกต สระน้ำสีเขียว", "วัดถ้ำเสือ จุดชมวิว 360 องศา"],
        included: ["รถตู้ปรับอากาศรับส่ง", "อาหารกลางวันแบบเซตเมนู"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.NATURE,
        province: ThaiProvince.KRABI,
        region: ThaiRegion.SOUTH,
        startTime: "08:30",
        endTime: "16:30"
    },
    {
        name: "ทริปเกาะห้อง - จุดชมวิว 360 องศา",
        description: "เกาะห้อง, ห้องลากูน, เกาะผักเบี้ย, เกาะลาดิง โดยเรือหางยาวแบบดั้งเดิม",
        price: 1000,
        duration: "1 วัน",
        location: "เกาะห้อง, กระบี่",
        images: [
            "https://images.unsplash.com/photo-1553531589-73fbba91af53",
            "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a",
            "https://images.unsplash.com/photo-1549448873-1f1966a3ea0d"
        ],
        highlights: ["เกาะลาดิง", "ห้องลากูน ทะเลใน", "เกาะห้อง จุดชมวิว 360 องศา"],
        included: ["รับคณะจากที่พัก", "อาหารกลางวันแบบปิกนิก"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.NATURE,
        province: ThaiProvince.KRABI,
        region: ThaiRegion.SOUTH,
        startTime: "09:00",
        endTime: "15:00"
    },
    {
        name: "แพ็กเกจกระบี่ 3 วัน 2 คืน The Classic Krabi",
        description: "ความสะดวกสบาย ทริปไม่เหนื่อยมาก เหมาะกับครอบครัวและคู่รัก เดินหาดอ่าวนาง ทัวร์ 4 เกาะ ทะเลแหวก ซื้อของฝาก",
        price: 3500,
        duration: "3 วัน 2 คืน",
        location: "กระบี่",
        images: [
            "https://images.unsplash.com/photo-1542640244-7e672d6cb466",
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3",
            "https://images.unsplash.com/photo-1547348983-500eccc2b1ec"
        ],
        highlights: ["หาดอ่าวนาง", "ทัวร์ 4 เกาะทะเลแหวก", "เกาะปอดะ"],
        included: ["รถรับส่ง", "ที่พัก 2 คืน", "ทัวร์ 4 เกาะอาหารบุฟเฟต์เที่ยง"],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.RELAXING,
        province: ThaiProvince.KRABI,
        region: ThaiRegion.SOUTH
    },
    {
        name: "แพ็กเกจกระบี่ 3 วัน 2 คืน Sea & Jungle Adventure",
        description: "เน้นกิจกรรมแอดเวนเจอร์ เที่ยวครบทั้งหมู่เกาะระดับโลกและป่าเขตร้อน วัดถ้ำเสือ ลานปูดำ หมู่เกาะพีพี สระมรกต",
        price: 4800,
        duration: "3 วัน 2 คืน",
        location: "กระบี่",
        images: [
            "https://images.unsplash.com/photo-1547348983-500eccc2b1ec",
            "https://images.unsplash.com/photo-1542640244-7e672d6cb466",
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3"
        ],
        highlights: ["วัดถ้ำเสือ", "ลานปูดำ ทะเลพีพี", "อ่าวมาหยา", "สระมรกต น้ำตกร้อน"],
        included: ["ที่พัก 2 คืน", "ทัวร์หมู่เกาะพีพี", "ทัวร์สระมรกต", "รถรับส่งสนามบิน"],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.ADVENTURE,
        province: ThaiProvince.KRABI,
        region: ThaiRegion.SOUTH
    },
    {
        name: "วันเดย์ทริป เกาะพีพี ไข่",
        description: "เจาะลึกทัวร์เกาะพีพี ไข่ ภูเก็ต ดำน้ำเกาะพีพี กระโดดน้ำปิเละลากูน อ่าวมาหยา ถ้ำไวกิ้ง",
        price: 1190,
        duration: "1 วัน",
        location: "ภูเก็ต, เกาะพีพี",
        images: [
            "https://images.unsplash.com/photo-1542640244-7e672d6cb466",
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3",
            "https://images.unsplash.com/photo-1547348983-500eccc2b1ec"
        ],
        highlights: ["อ่าวมาหยา", "อ่าวปิเละลากูน", "ถ้ำไวกิ้ง", "เกาะไข่"],
        included: ["อาหาร 3 มื้อ", "เรือสปีดโบ๊ท", "รถรับส่ง", "ฟรี Paddle board"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.NATURE,
        province: ThaiProvince.PHUKET,
        region: ThaiRegion.SOUTH,
        startTime: "07:30",
        endTime: "17:30"
    },
    {
        name: "ทัวร์เกาะเฮ ซันเซท เรือยอร์ช ล่องเรือชมพระอาทิตย์ตก",
        description: "ออกเดินทางจากท่าเรืออ่าวฉลอง ดำน้ำตื้นดูปะการัง พักผ่อนหาดทรายขาว ล่องเรือชมพระอาทิตย์ตกสุดโรแมนติก",
        price: 950,
        duration: "1 วัน",
        location: "เกาะเฮ, ภูเก็ต",
        images: [
            "https://images.unsplash.com/photo-1561710959-1e3c8bc2c730",
            "https://images.unsplash.com/photo-1519046904884-53103b34b206",
            "https://images.unsplash.com/photo-1553531384-cc64ac80f931"
        ],
        highlights: ["เรือยอร์ช คาตามารัน", "เกาะเฮ (Coral Island)", "พระอาทิตย์ตกกลางทะเล"],
        included: ["รถรับส่ง", "อาหารเย็นบนเรือ"],
        excluded: ["กิจกรรมทางน้ำ เล่นกล้วย พาราเซลลิ่ง"],
        type: TourType.ONE_DAY,
        category: TourCategory.RELAXING,
        province: ThaiProvince.PHUKET,
        region: ThaiRegion.SOUTH,
        startTime: "11:00",
        endTime: "19:00"
    },
    {
        name: "Carnival Magic Phuket",
        description: "ปาร์คเปิดใหม่ โชว์เด็กดูได้ เที่ยวแบบครอบครัว โชว์ Carnival Magic ยิ่งใหญ่ที่สุดในภูเก็ต โชว์แสงสีตระกานตา",
        price: 1500,
        duration: "4 ชั่วโมง",
        location: "ภูเก็ต",
        images: [
            "https://images.unsplash.com/photo-1549448873-1f1966a3ea0d",
            "https://images.unsplash.com/photo-1553531589-73fbba91af53",
            "https://images.unsplash.com/photo-1561710959-1e3c8bc2c730"
        ],
        highlights: ["โชว์พาเหรดที่ยาวที่สุด", "โครงสร้างไฟ LED ใหญ่ที่สุด", "ปาร์คแสงสีเสียงระดับโลก"],
        included: ["บัตรเข้าชมโชว์"],
        excluded: ["อาหารบุฟเฟ่ต์ เพิ่มเงินหากต้องการ"],
        type: TourType.ONE_DAY,
        category: TourCategory.NIGHTLIFE,
        province: ThaiProvince.PHUKET,
        region: ThaiRegion.SOUTH,
        startTime: "17:30",
        endTime: "21:30"
    },
    {
        name: "แพ็คเกจทัวร์ภูเก็ต 1 ฟรี 1",
        description: "ที่พัก โรงแรม ฮอเร้นจ์ ภูเก็ตทาวน์ จอยทัวร์เกาะสิมิลัน อาหารกลางวัน โปรโมชั่นดีเยี่ยม",
        price: 4249, // 8499 / 2
        duration: "3 วัน 2 คืน",
        location: "ภูเก็ต",
        images: [
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3",
            "https://images.unsplash.com/photo-1547348983-500eccc2b1ec",
            "https://images.unsplash.com/photo-1542640244-7e672d6cb466"
        ],
        highlights: ["ที่พัก 2 คืนภูเก็ตทาวน์", "ทัวร์เกาะสิมิลัน หรือ เกาะสุรินทร์"],
        included: ["โรงแรม 2 คืน", "รถรับส่งท่าเรือ", "อุปกรณ์ดำน้ำ อาหารกลางวันบนเกาะ"],
        excluded: ["อาหารเช้าที่โรงแรม"],
        type: TourType.PACKAGE,
        category: TourCategory.NATURE,
        province: ThaiProvince.PHUKET,
        region: ThaiRegion.SOUTH
    },
    {
        name: "จอยทริปเกมส์ฟิชชิ่ง ตกปลา เกาะราชา",
        description: "ออกจากท่าเรืออ่าวฉลอง ล่องเรือลากปลา แวะตกปลาหน้าดิน ดำน้ำเกาะราชา",
        price: 3900,
        duration: "1 วัน",
        location: "เกาะราชา, ภูเก็ต",
        images: [
            "https://images.unsplash.com/photo-1522851608674-8d96b997c65c",
            "https://images.unsplash.com/photo-1551206127-187515fc66cd",
            "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57"
        ],
        highlights: ["ลากปลาตกปลาบนเรือ", "เกาะราชาใหญ่", "ดำน้ำดูปะการัง"],
        included: ["อุปกรณ์ตกปลา", "อาหารกลางวัน", "รถรับส่งโรงแรมเฉพาะโซน"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.ADVENTURE,
        province: ThaiProvince.PHUKET,
        region: ThaiRegion.SOUTH,
        startTime: "07:45",
        endTime: "16:30"
    },

    // =================== ภาคอีสาน ===================
    {
        name: "ทัวร์ทะเลบัวแดง - วังนาคินทร์คำชะโนด (อุดรธานี)",
        description: "หนองหานกุมภวาปี สัมผัสทุ่งดอกบัวสีชมพูที่บานสะพรั่งสุดลูกหูลูกตา ป่าคำชะโนด และวัดป่าภูก้อน",
        price: 1800,
        duration: "1 วัน",
        location: "อุดรธานี",
        images: [
            "https://images.unsplash.com/photo-1598460517592-80dc48e77868",
            "https://images.unsplash.com/photo-1610996884635-43a9c7b8c7fc",
            "https://images.unsplash.com/photo-1547348983-500eccc2b1ec"
        ],
        highlights: ["ทะเลบัวแดงหนองหาน", "วังนาคินทร์คำชะโนด", "วัดป่าภูก้อน พระพุทธไสยาสน์หินอ่อน"],
        included: ["รถรับ-ส่ง", "ค่าล่องเรือ", "อาหารกลางวัน"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.CULTURAL,
        province: ThaiProvince.UDON_THANI,
        region: ThaiRegion.NORTHEAST,
        startTime: "07:00",
        endTime: "17:00"
    },
    {
        name: "ทัวร์เชียงคาน - สกายวอล์ค - แก่งคุดคู้ (เลย)",
        description: "สัมผัสความตื่นเต้นบนทางเดินกระจกใสที่สกายวอล์คเชียงคาน แก่งคุดคู้ วัดศรีคุณเมือง ตะลุยถนนคนเดิน",
        price: 1200,
        duration: "1 วัน",
        location: "เชียงคาน, เลย",
        images: [
            "https://images.unsplash.com/photo-1610996884635-43a9c7b8c7fc",
            "https://images.unsplash.com/photo-1598460517592-80dc48e77868",
            "https://images.unsplash.com/photo-1528181304800-259b08848526"
        ],
        highlights: ["สกายวอล์คเชียงคาน (ภูคกงิ้ว)", "แก่งคุดคู้ แม่น้ำโขง", "วัดศรีคุณเมือง", "ถนนคนเดินเชียงคาน"],
        included: ["รถรับ-ส่ง", "ประกันอุบัติเหตุ", "ค่าเข้าชมสถานที่"],
        excluded: [],
        type: TourType.ONE_DAY,
        category: TourCategory.CULTURAL,
        province: ThaiProvince.LOEI,
        region: ThaiRegion.NORTHEAST,
        startTime: "08:30",
        endTime: "17:00"
    },
    {
        name: "แพ็กเกจบึงกาฬ 3 วัน 2 คืน ตามรอยพญานาค ถ้ำนาคา",
        description: "มหัศจรรย์ภูสิงห์ ถ้ำนาคา หินสามวาฬ ภูทอก เกาะดอนโพธิ์",
        price: 5500,
        duration: "3 วัน 2 คืน",
        location: "บึงกาฬ",
        images: [
            "https://images.unsplash.com/photo-1558223637-299f2e7c4f1c",
            "https://images.unsplash.com/photo-1598460517592-80dc48e77868",
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3"
        ],
        highlights: ["หินสามวาฬ ยอดภูสิงห์", "ถ้ำนาคา อุทยานแห่งชาติภูลังกา", "เกาะดอนโพธิ์ บึงโขงหลง", "วัดเจติยาคีรีวิหาร (ภูทอก)"],
        included: ["รถตู้รับส่งสนามบิน", "ที่พัก 2 คืน", "ทัวร์นำเที่ยว", "อาหารตามรายละเอียด"],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.ADVENTURE,
        province: ThaiProvince.BUENG_KAN,
        region: ThaiRegion.NORTHEAST
    },
    {
        name: "แพ็กเกจอุบลราชธานี 3 วัน 2 คืน Grand Canyon & Glowing Temple",
        description: "สามพันโบก ผาแต้ม วัดสิรินธรวราราม วัดเรืองแสง หาดหงส์ วัดพระธาตุหนองบัว",
        price: 4500,
        duration: "3 วัน 2 คืน",
        location: "อุบลราชธานี",
        images: [
            "https://images.unsplash.com/photo-1547348983-500eccc2b1ec",
            "https://images.unsplash.com/photo-1542640244-7e672d6cb466",
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3"
        ],
        highlights: ["วัดพระธาตุหนองบัว", "วัดสิรินธรวราราม (วัดเรืองแสง)", "สามพันโบก แม่น้ำโขง", "เนินทรายหาดหงส์"],
        included: ["ที่พัก 2 คืน", "รถตู้ VIP รับส่ง", "ทัวร์ล่องเรือและอุทยาน"],
        excluded: [],
        type: TourType.PACKAGE,
        category: TourCategory.NATURE,
        province: ThaiProvince.UBON_RATCHATHANI,
        region: ThaiRegion.NORTHEAST
    }
];

async function main() {
    console.log('🌱 Starting to seed regional tours...');

    console.log('Inserting new regional tours without wiping old data...');

    for (const tour of toursData) {
        // Generate dates for schedule
        const isOneDay = tour.type === 'ONE_DAY';

        // Create base date exactly 30 days from now
        const startDate = new Date();
        startDate.setDate(startDate.getDate() + 30);
        startDate.setHours(9, 0, 0, 0); // Default 9 AM

        const endDate = new Date(startDate);
        if (!isOneDay) {
            endDate.setDate(endDate.getDate() + 2); // default +2 days package
        } else {
            endDate.setHours(17, 0, 0, 0); // default end 5 PM
        }

        const createdTour = await prisma.tour.create({
            data: {
                name: tour.name,
                description: tour.description,
                price: tour.price,
                duration: tour.duration,
                location: tour.location,
                images: JSON.stringify(tour.images),
                highlights: JSON.stringify(tour.highlights),
                included: JSON.stringify(tour.included),
                excluded: JSON.stringify(tour.excluded),
                type: tour.type,
                category: tour.category,
                province: tour.province,
                region: tour.region,
                startTime: tour.startTime || null,
                endTime: tour.endTime || null,
                minPeople: tour.minPeople || 1,
                maxPeople: tour.maxPeople || 20,
                schedules: {
                    create: [
                        {
                            startDate: startDate,
                            endDate: endDate,
                            maxSeats: tour.maxPeople || 20,
                            price: tour.price,
                            status: 'AVAILABLE'
                        }
                    ]
                }
            }
        });
        console.log(`✅ Created tour: [${createdTour.region}] ${createdTour.name}`);
    }

    console.log('🎉 Seeding regional tours finished successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
