"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Plus,
  Trash2,
  ImageIcon,
  Loader2,
  X,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  CheckCircle2,
  ShieldAlert,
  Info,
  DollarSign,
  Clock,
  MapPin,
  Check,
  Sparkles,
  Layers,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/admin.api";
import {
  THAI_PROVINCES,
  REGIONS,
  CATEGORIES,
  getRegionByProvince,
  type RegionKey,
} from "@/lib/thai-provinces";

// ── Zod Schema ──────────────────────────────────────────────
const tourSchema = z.object({
  name: z.string().min(1, "กรุณากรอกชื่อทัวร์"),
  description: z.string().min(1, "กรุณากรอกคำอธิบาย"),
  price: z.coerce.number().min(0, "ราคาต้องมากกว่า 0"),
  duration: z.string().min(1, "กรุณาเลือกระยะเวลา"),
  location: z.string().min(1, "กรุณากรอกสถานที่"),
  type: z.enum(["ONE_DAY", "PACKAGE", "PREMIUM"]),
  category: z.enum([
    "ADVENTURE",
    "RELAXATION",
    "CULTURAL",
    "NATURE",
    "HISTORICAL",
    "FOOD",
    "SHOPPING",
    "NIGHTLIFE",
    "OTHER",
  ]),
  province: z.string().optional(),
  region: z.enum(["CENTRAL", "NORTH", "NORTHEAST", "SOUTH"]).optional(),
  minPeople: z.coerce.number().min(1, "จำนวนคนขั้นต่ำต้องอย่างน้อย 1"),
  maxPeople: z.coerce.number().min(1, "จำนวนคนสูงสุดต้องอย่างน้อย 1"),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isActive: z.boolean().optional(),
});

type TourFormValues = z.infer<typeof tourSchema>;

interface TourFormProps {
  initialData?: TourFormValues & {
    id: string;
    images?: string[];
    highlights?: string[] | string;
    included?: string[] | string;
    excluded?: string[] | string;
    startTime?: string;
    endTime?: string;
    startDate?: string;
    endDate?: string;
  };
  isEdit?: boolean;
}

// ── Select styling helper ───────────────────────────────────
const selectClass =
  "flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500";

// ── Quick Suggestions ──────────────────────────────────────
const QUICK_SUGGESTIONS = {
  HIGHLIGHTS: [
    "พาเที่ยวครบทุกจุดสำคัญ",
    "ชมพระอาทิตย์ตกดิน",
    "อาหารทะเลสดๆ มื้อใหญ่",
    "ไกด์ท้องถิ่นผู้เชี่ยวชาญ",
    "เรือสปีดโบ๊ทส่วนตัว",
    "ถ่ายรูปสวยทุกมุม",
  ],
  INCLUDED: [
    "รถรับ-ส่งโรงแรม",
    "ประกันคุมครองอุบัติเหตุ",
    "มัคคุเทศก์ (ไกด์)",
    "ค่าธรรมเนียมเข้าอุทยาน",
    "อาหารกลางวัน และน้ำดื่ม",
  ],
  EXCLUDED: [
    "ทิปสำหรับไกด์และคนขับรถ",
    "ค่าใช้จ่ายส่วนตัวอื่นๆ",
    "เครื่องดื่มแอลกอฮอล์",
    "ภาษีมูลค่าเพิ่ม 7%",
  ],
};

export default function TourForm({
  initialData,
  isEdit = false,
}: TourFormProps) {
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [removedImages, setRemovedImages] = useState<string[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [included, setIncluded] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [listModal, setListModal] = useState<{
    isOpen: boolean;
    type: "HIGHLIGHTS" | "INCLUDED" | "EXCLUDED";
    label: string;
    setter: React.Dispatch<React.SetStateAction<string[]>>;
    currentItems: string[];
  } | null>(null);
  const [modalInput, setModalInput] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    trigger,
    formState: { errors, isValid },
  } = useForm<TourFormValues>({
    resolver: zodResolver(tourSchema),
    defaultValues: {
      type: "PACKAGE",
      category: "OTHER",
      isActive: true,
      minPeople: 1,
      maxPeople: 10,
      startTime: "",
      endTime: "",
      startDate: "",
      endDate: "",
    },
  });

  const tourType = watch("type");
  const watchedDuration = watch("duration");
  const watchedStartDate = watch("startDate");
  const selectedProvince = watch("province");

  // ── Auto-fill วันที่กลับ (Magic Logic) ────────────────────
  useEffect(() => {
    // ตรวจสอบว่ามีทั้งวันที่เริ่มและระยะเวลาทริป
    if (watchedStartDate && watchedDuration) {
      // ใช้ Regex ดึงตัวเลขตัวแรกจากช่อง duration (เช่น "3 วัน 2 คืน" จะได้เลข 3)
      const match = watchedDuration.match(/\d+/);
      if (match) {
        const days = parseInt(match[0]);
        if (days > 1) {
          const start = new Date(watchedStartDate);
          // วันที่จบ = วันที่เริ่ม + (จำนวนวัน - 1)
          const end = new Date(start);
          end.setDate(start.getDate() + (days - 1));

          // แปลงกลับเป็น format YYYY-MM-DD เพื่อใส่ใน input date
          const formattedEnd = end.toISOString().split("T")[0];
          setValue("endDate", formattedEnd);
        } else if (days === 1) {
          // ถ้าเป็น 1 วัน ให้วันที่จบเป็นวันเดียวกัน
          setValue("endDate", watchedStartDate);
        }
      }
    }
  }, [watchedStartDate, watchedDuration, setValue]);

  // ── Auto-fill Region เมื่อเลือกจังหวัด ────────────────────
  useEffect(() => {
    if (selectedProvince) {
      const region = getRegionByProvince(selectedProvince);
      if (region) {
        setValue("region", region);
      }
    }
  }, [selectedProvince, setValue]);

  // ── Initialize form with existing data ─────────────────────
  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        description: initialData.description,
        price: initialData.price,
        duration: initialData.duration,
        location: initialData.location,
        type: initialData.type,
        category: initialData.category,
        province: initialData.province,
        region: initialData.region,
        minPeople: initialData.minPeople,
        maxPeople: initialData.maxPeople,
        startTime: initialData.startTime || "",
        endTime: initialData.endTime || "",
        startDate: initialData.startDate
          ? new Date(initialData.startDate).toISOString().split("T")[0]
          : "",
        endDate: initialData.endDate
          ? new Date(initialData.endDate).toISOString().split("T")[0]
          : "",
        isActive: initialData.isActive,
      });

      // Parse images — อาจเป็น JSON string หรือ array
      const imgs = initialData.images;
      if (Array.isArray(imgs)) {
        setExistingImages(imgs);
      } else if (typeof imgs === "string") {
        try {
          setExistingImages(JSON.parse(imgs));
        } catch {
          setExistingImages([]);
        }
      } else {
        setExistingImages([]);
      }

      // Parse list fields
      const parseList = (val: string[] | string | undefined): string[] => {
        if (Array.isArray(val)) return val;
        if (typeof val === "string") {
          try {
            return JSON.parse(val);
          } catch {
            return [];
          }
        }
        return [];
      };
      setHighlights(parseList(initialData.highlights));
      setIncluded(parseList(initialData.included));
      setExcluded(parseList(initialData.excluded));
    }
  }, [initialData, reset]);

  // ── Remove existing image ──────────────────────────────────
  const handleRemoveExistingImage = (imageUrl: string) => {
    setExistingImages((prev) => prev.filter((img) => img !== imageUrl));
    setRemovedImages((prev) => [...prev, imageUrl]);
  };

  // ── Remove new image file ──────────────────────────────────
  const handleRemoveNewImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Submit ─────────────────────────────────────────────────
  const onSubmit = async (data: TourFormValues) => {
    setIsLoading(true);
    try {
      // 1. Map province name/value to Enum value (English)
      const provinceEnum = THAI_PROVINCES.find(
        (p) => p.name === data.province || p.value === data.province,
      )?.value;

      if (isEdit) {
        // Prepare update payload
        const { province, ...restData } = data;
        const finalProvince =
          provinceEnum || (province && province !== "" ? province : undefined);

        const updatePayload = {
          ...restData,
          province: finalProvince,
          highlights,
          included,
          excluded,
          // Ensure dates are passed (even if empty string)
          startDate: data.startDate || "",
          endDate: data.endDate || "",
        };

        // 1. Call Update API (Whitelisted fields only)
        await adminApi.updateTour(initialData!.id, updatePayload);

        // 2. Handle Image Removal if any
        if (removedImages.length > 0) {
          await adminApi.removeImages(initialData!.id, removedImages);
        }

        // 3. Upload new images if any
        if (imageFiles.length > 0) {
          const formData = new FormData();
          imageFiles.forEach((file) => formData.append("images", file));
          await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/tours/${initialData!.id}/images`,
            {
              method: "POST",
              credentials: "include",
              body: formData,
            },
          );
        }

        toast.success("อัปเดตข้อมูลทัวร์เรียบร้อยแล้ว!");
      } else {
        // Create new tour using FormData
        const formData = new FormData();
        formData.append("name", data.name);
        formData.append("description", data.description);
        formData.append("price", data.price.toString());
        formData.append("duration", data.duration);
        formData.append("location", data.location);
        formData.append("type", data.type);
        formData.append("category", data.category);
        if (provinceEnum) {
          formData.append("province", provinceEnum);
        } else if (data.province) {
          formData.append("province", data.province);
        }
        if (data.region) formData.append("region", data.region);
        if (data.startTime) formData.append("startTime", data.startTime);
        if (data.endTime) formData.append("endTime", data.endTime);
        if (data.startDate) formData.append("startDate", data.startDate);
        if (data.endDate) formData.append("endDate", data.endDate);
        formData.append("minPeople", data.minPeople.toString());
        formData.append("maxPeople", data.maxPeople.toString());
        formData.append("isActive", (data.isActive ?? true).toString());
        formData.append("highlights", JSON.stringify(highlights));
        formData.append("included", JSON.stringify(included));
        formData.append("excluded", JSON.stringify(excluded));

        imageFiles.forEach((file) => {
          formData.append("images", file);
        });

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/tours`,
          {
            method: "POST",
            credentials: "include",
            body: formData,
          },
        );

        if (!res.ok) {
          let errorMessage = "ล้มเหลวในการสร้างทัวร์";
          try {
            const errorData = await res.json();
            errorMessage = errorData.message || errorMessage;
          } catch (e) {
            // If not JSON, use the status text
            errorMessage = `Error ${res.status}: ${res.statusText}`;
          }
          throw new Error(errorMessage);
        }
        toast.success("สร้างทัวร์ใหม่สำเร็จ!");
      }

      router.push("/admin/tours");
      router.refresh();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "เกิดข้อผิดพลาด";
      console.error("Submit Error:", error);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Add/Remove list items ──────────────────────────────────
  const openListModal = (
    type: "HIGHLIGHTS" | "INCLUDED" | "EXCLUDED",
    label: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    currentItems: string[],
  ) => {
    setListModal({ isOpen: true, type, label, setter, currentItems });
    setModalInput("");
  };

  const handleModalAdd = () => {
    if (modalInput.trim() !== "" && listModal) {
      listModal.setter((prev) => [...prev, modalInput.trim()]);
      setModalInput("");
    }
  };

  const handleSuggestionClick = (text: string) => {
    if (listModal) {
      listModal.setter((prev) => [...prev, text]);
    }
  };

  const handleRemoveItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    currentItems: string[],
    index: number,
  ) => {
    const newItems = [...currentItems];
    newItems.splice(index, 1);
    setter(newItems);
  };

  const nextStep = async () => {
    let fields: any[] = [];
    if (currentStep === 1) {
      fields = ["name", "location", "category", "type", "description"];
    } else if (currentStep === 2) {
      fields = ["price", "duration", "minPeople", "maxPeople"];
    }

    const isStepValid = await trigger(fields);
    if (isStepValid) {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      toast.error("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน");
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-5xl mx-auto my-8 px-4">
      {/* ── Progress Stepper ────────────────────────────── */}
      <div className="mb-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: "0%" }}
            animate={{ width: `${((currentStep - 1) / 2) * 100}%` }}
            className="h-full bg-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.4)]"
          />
        </div>
        
        <div className="relative flex justify-between">
          {[
            { step: 1, label: "ข้อมูลเบื้องต้น", icon: Info },
            { step: 2, label: "ราคาและเวลา", icon: Clock },
            { step: 3, label: "รูปภาพและรายละเอียด", icon: Sparkles },
          ].map((s) => (
            <div key={s.step} className="flex flex-col items-center gap-4">
              <motion.div
                initial={false}
                animate={{
                  scale: currentStep === s.step ? 1.1 : 1,
                  backgroundColor: currentStep >= s.step ? "#14b8a6" : "#f1f5f9",
                  color: currentStep >= s.step ? "#ffffff" : "#94a3b8",
                  boxShadow: currentStep === s.step ? "0 0 25px rgba(20,184,166,0.4)" : "none",
                }}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center relative z-10 border-4 border-white transition-all`}
              >
                {currentStep > s.step ? (
                  <Check className="w-6 h-6" />
                ) : (
                  <s.icon className={`w-6 h-6 ${currentStep >= s.step ? "text-white" : "text-slate-400"}`} />
                )}
              </motion.div>
              <span className={`text-xs font-black uppercase tracking-[0.2em] ${currentStep >= s.step ? "text-teal-600" : "text-slate-400"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Card className="shadow-[0_20px_50px_rgba(0,0,0,0.04)] border-none rounded-[3rem] overflow-hidden bg-white/70 backdrop-blur-xl">
        <CardContent className="p-0">
          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-10 lg:p-14 space-y-10"
                >
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                        <Info className="w-5 h-5" />
                      </div>
                      ข้อมูลเบื้องต้น
                    </h2>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">ระบุชื่อและรายละเอียดทัวร์ที่น่าสนใจ</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">ชื่อทัวร์</label>
                      <Input
                        {...register("name")}
                        placeholder="เช่น ทริปเที่ยวทะเลภูเก็ต 3 วัน 2 คืน"
                        className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-teal-500/10 text-base font-bold transition-all px-6"
                      />
                      {errors.name && <p className="text-rose-500 text-xs font-bold mt-2 ml-1">⚠ {errors.name.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">หมวดหมู่</label>
                      <select {...register("category")} className={`${selectClass} h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6`}>
                        {CATEGORIES.map((cat: any) => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">ประเภททัวร์</label>
                      <select {...register("type")} className={`${selectClass} h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6`}>
                        <option value="PACKAGE">แพ็คเกจทัวร์ (Package)</option>
                        <option value="ONE_DAY">ทัวร์วันเดียว (One Day Trip)</option>
                        <option value="PREMIUM">พรีเมียม (Premium Choice)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1 text-teal-600">จุดหมายปลายทาง</label>
                      <div className="relative group">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-500" />
                        <Input
                          {...register("location")}
                          placeholder="เช่น หาดป่าตอง, ภูเก็ต"
                          className="h-14 pl-12 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white text-base font-bold transition-all"
                        />
                      </div>
                      {errors.location && <p className="text-rose-500 text-xs font-bold mt-2 ml-1">⚠ {errors.location.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">เลือกจังหวัด</label>
                      <select {...register("province")} className={`${selectClass} h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6`}>
                        <option value="">— เลือกจังหวัด —</option>
                        {THAI_PROVINCES.map((p: any) => (
                          <option key={p.value} value={p.value}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">คำอธิบายรายละเอียด</label>
                      <textarea
                        {...register("description")}
                        rows={6}
                        className="w-full rounded-[2rem] border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-teal-500/20 text-base font-bold transition-all p-6 outline-none"
                        placeholder="กรอกรายละเอียดแผนการเดินทางโดยสังเขป..."
                      />
                      {errors.description && <p className="text-rose-500 text-xs font-bold mt-2 ml-1">⚠ {errors.description.message}</p>}
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-10 lg:p-14 space-y-10"
                >
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Clock className="w-5 h-5" />
                      </div>
                      ราคาและตารางเวลา
                    </h2>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">กำหนดราคาและรอบการเดินทาง</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1 text-emerald-600">ราคา (บาท)</label>
                      <div className="relative">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500" />
                        <Input
                          type="number"
                          {...register("price")}
                          placeholder="2500"
                          className="h-14 pl-12 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white text-lg font-black"
                        />
                      </div>
                      {errors.price && <p className="text-rose-500 text-xs font-bold mt-2 ml-1">⚠ {errors.price.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">ระยะเวลาทริป</label>
                      <Input
                        {...register("duration")}
                        placeholder="เช่น 3 วัน 2 คืน"
                        className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">วันที่เริ่มทริป</label>
                      <Input type="date" {...register("startDate")} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">วันที่จบ (Auto-fill)</label>
                      <Input type="date" {...register("endDate")} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6" />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">เวลาเริ่ม</label>
                      <Input type="time" {...register("startTime")} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">เวลาสิ้นสุด</label>
                      <Input type="time" {...register("endTime")} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6" />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">จำนวนคนขั้นต่ำ</label>
                      <Input type="number" {...register("minPeople")} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">จำนวนคนสูงสุด</label>
                      <Input type="number" {...register("maxPeople")} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-6" />
                    </div>

                    <div className="md:col-span-2 pt-4">
                      <label className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center justify-between cursor-pointer hover:bg-white transition-all group">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${watch("isActive") ? "bg-emerald-100 text-emerald-600" : "bg-slate-200 text-slate-400"}`}>
                            <CheckCircle2 className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-black text-slate-900">เปิดใช้งานทันที</p>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">สถานะปัจจุบัน: {watch("isActive") ? "ออนไลน์" : "ร่างจดหมาย"}</p>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          {...register("isActive")}
                          className="w-6 h-6 accent-teal-600 rounded-lg cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-10 lg:p-14 space-y-10"
                >
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      รูปภาพและข้อมูลเพิ่มเติม
                    </h2>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">ระบุสิ่งที่ได้รับและภาพถ่ายที่สวยงาม</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest tracking-[0.2em]">อัลบั้มรูปภาพ</label>
                        <span className="text-xs font-black bg-slate-900 text-white px-3 py-1 rounded-full uppercase">{existingImages.length + imageFiles.length} รูป</span>
                      </div>
                      
                      {/* Existing Images */}
                      {existingImages.length > 0 && (
                        <div className="grid grid-cols-3 gap-3">
                          {existingImages.map((url, idx) => (
                            <div key={idx} className="relative aspect-square group rounded-[1.5rem] overflow-hidden shadow-sm border border-slate-100">
                              <img
                                src={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_S3_URL}/${url}`}
                                alt="Tour"
                                className="w-full h-full object-cover transition-transform group-hover:scale-110"
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveExistingImage(url)}
                                className="absolute inset-0 bg-rose-500/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-6 h-6 text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="relative">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                          onChange={(e) => {
                            if (e.target.files) {
                              setImageFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                            }
                          }}
                        />
                        <div className="border-3 border-dashed border-slate-100 rounded-[2.5rem] p-10 text-center group-hover:border-teal-500 transition-all bg-slate-50/50 hover:bg-white hover:shadow-xl hover:shadow-teal-500/5">
                          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-4" />
                          <p className="text-slate-900 font-black">คลิกเพื่ออัปโหลด</p>
                          <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mt-1">สูงสุด 10 รูป (PNG, JPG)</p>
                        </div>
                      </div>

                      {imageFiles.length > 0 && (
                        <div className="grid grid-cols-4 gap-2">
                          {imageFiles.map((file, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl bg-teal-50 flex items-center justify-center group border border-teal-100 overflow-hidden">
                              <Check className="w-6 h-6 text-teal-600 animate-bounce" />
                              <button
                                type="button"
                                onClick={() => handleRemoveNewImage(idx)}
                                className="absolute inset-0 bg-rose-500 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-8">
                      {/* Lists */}
                      {[
                        { title: "จุดเด่นของทัวร์", state: highlights, setter: setHighlights, type: "HIGHLIGHTS", icon: Lightbulb, color: "bg-teal-50 text-teal-600", borderColor: "border-teal-100" },
                        { title: "สิ่งที่รวมอยู่", state: included, setter: setIncluded, type: "INCLUDED", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600", borderColor: "border-emerald-100" },
                        { title: "สิ่งที่ไม่รวม", state: excluded, setter: setExcluded, type: "EXCLUDED", icon: ShieldAlert, color: "bg-rose-50 text-rose-600", borderColor: "border-rose-100" },
                      ].map((item) => (
                        <div key={item.type} className="space-y-4">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest tracking-[0.2em]">{item.title}</label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 rounded-full border-slate-200 font-bold px-4"
                              onClick={() => openListModal(item.type as any, item.title, item.setter, item.state)}
                            >
                              <Plus className="w-3 h-3 mr-1" /> เพิ่ม
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {item.state.map((text, i) => (
                              <div key={i} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${item.color} ${item.borderColor}`}>
                                {text}
                                <button type="button" onClick={() => handleRemoveItem(item.setter, item.state, i)} className="hover:text-rose-500">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                            {item.state.length === 0 && <p className="text-xs text-slate-300 italic px-2">ยังไม่ได้ระบุข้อมูล</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Footer Navigation ────────────────────────────── */}
            <div className="p-8 lg:p-10 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
              <Button
                type="button"
                variant="ghost"
                onClick={currentStep === 1 ? () => router.push("/admin/tours") : prevStep}
                className="h-14 px-8 rounded-2xl text-slate-500 font-bold hover:bg-white"
              >
                <ChevronLeft className="w-5 h-5 mr-3" />
                {currentStep === 1 ? "ยกเลิก" : "ย้อนกลับ"}
              </Button>

              <div className="flex gap-4">
                {currentStep < 3 ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="h-14 px-10 rounded-2xl bg-slate-900 text-white font-black uppercase tracking-[0.2em] text-xs hover:bg-teal-600 shadow-xl shadow-slate-900/10 transition-all flex items-center gap-3"
                  >
                    ถัดไป
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className={`h-14 px-12 rounded-2xl text-white font-black uppercase tracking-[0.2em] text-sm shadow-2xl transition-all flex items-center gap-3 ${isEdit ? "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20" : "bg-teal-600 hover:bg-teal-700 shadow-teal-500/20"}`}
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Layers className="w-5 h-5" />
                        {isEdit ? "บันทึกการเปลี่ยนแปลง" : "สร้างทัวร์ใหม่"}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* ── List Editor Modal ────────────────────────────────── */}
      {listModal?.isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center">
                    {listModal.type === "HIGHLIGHTS" ? (
                      <Lightbulb className="w-5 h-5" />
                    ) : listModal.type === "INCLUDED" ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <ShieldAlert className="w-5 h-5" />
                    )}
                  </div>
                  จัดการ{listModal.label}
                </h3>
              </div>
              <button
                onClick={() => setListModal(null)}
                className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-full transition-colors text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Input section */}
              <div className="flex gap-2">
                <Input
                  className="flex-1 rounded-xl h-12 font-medium"
                  placeholder={`กรอก${listModal.label}ที่นี่...`}
                  value={modalInput}
                  onChange={(e) => setModalInput(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && (e.preventDefault(), handleModalAdd())
                  }
                />
                <Button
                  type="button"
                  onClick={handleModalAdd}
                  className="bg-teal-600 hover:bg-teal-700 h-12 px-6 rounded-xl font-bold"
                >
                  เพิ่ม
                </Button>
              </div>

              {/* Suggestions Section */}
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  คำแนะนำยอดนิยม
                </label>
                <div className="flex flex-wrap gap-2">
                  {listModal && QUICK_SUGGESTIONS[listModal.type].map((suggest) => (
                    <button
                      key={suggest}
                      type="button"
                      onClick={() => handleSuggestionClick(suggest)}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-600 hover:border-teal-500 hover:text-teal-600 hover:bg-teal-50 transition-all shadow-sm"
                    >
                      + {suggest}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-400 font-medium italic">
                  *
                  ข้อมูลที่เพิ่มจะปรากฏในหน้ารายละเอียดทัวร์เพื่อให้ลูกค้าตัดสินใจได้ง่ายขึ้น
                </p>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <Button
                onClick={() => setListModal(null)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black rounded-xl h-12 uppercase tracking-widest text-xs"
              >
                เสร็จเรียบร้อย
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
