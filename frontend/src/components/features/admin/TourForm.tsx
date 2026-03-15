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
import toast from "react-hot-toast";
import {
  Plus,
  Trash2,
  ImageIcon,
  Loader2,
  X,
  ChevronLeft,
  Lightbulb,
  CheckCircle2,
  ShieldAlert,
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
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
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

  return (
    <div className="max-w-4xl mx-auto my-8">
      {/* ── Breadcrumb/Back link ─────────────────────────── */}
      <div className="mb-4">
        <Button
          variant="ghost"
          size="sm"
          className="text-slate-500 hover:text-slate-800 flex items-center gap-1"
          onClick={() => router.push("/admin/tours")}
        >
          <ChevronLeft className="w-4 h-4" />
          กลับหน้าจัดการทัวร์
        </Button>
      </div>

      <Card className="shadow-md border-slate-200">
        <CardHeader className="bg-slate-50 border-b border-slate-100 rounded-t-xl">
          <CardTitle className="text-2xl font-bold text-slate-800">
            {isEdit ? "แก้ไขข้อมูลทัวร์" : "เพิ่มทัวร์ใหม่"}
          </CardTitle>
          <CardDescription className="text-slate-500">
            {isEdit
              ? "แก้ไขรายละเอียดแพ็คเกจทัวร์ของคุณ"
              : "กรอกรายละเอียดเพื่อเพิ่มแพ็คเกจทัวร์ใหม่ลงในระบบ"}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* ── ส่วนที่ 1: ข้อมูลพื้นฐาน ──────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  ชื่อทัวร์
                </label>
                <Input
                  {...register("name")}
                  placeholder="เช่น ทริปเที่ยวทะเลภูเก็ต 3 วัน 2 คืน"
                  className="focus:ring-teal-500"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  สถานที่
                </label>
                <Input
                  {...register("location")}
                  placeholder="เช่น หาดป่าตอง, ภูเก็ต"
                />
                {errors.location && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.location.message}
                  </p>
                )}
              </div>
            </div>

            {/* ── แถวที่ 2: ราคา และ ระยะเวลาทริป ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  ราคา (บาท)
                </label>
                <Input
                  type="number"
                  {...register("price")}
                  placeholder="2500"
                />
                {errors.price && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.price.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  ระยะเวลาทริป (เช่น 3 วัน 2 คืน)
                </label>
                <Input
                  {...register("duration")}
                  placeholder="เช่น 3 วัน 2 คืน"
                />
                {errors.duration && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.duration.message}
                  </p>
                )}
              </div>
            </div>

            {/* ── แถวที่ 3: ประเภททัวร์ และ หมวดหมู่ ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  ประเภททัวร์
                </label>
                <select {...register("type")} className={selectClass}>
                  <option value="PACKAGE">แพ็คเกจทัวร์ (Package)</option>
                  <option value="ONE_DAY">ทัวร์วันเดียว (One Day Trip)</option>
                  <option value="PREMIUM">พรีเมียม (Premium Choice)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  หมวดหมู่
                </label>
                <select {...register("category")} className={selectClass}>
                  {CATEGORIES.map((cat: { value: string; label: string }) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* ── แถวที่ 4: วันที่เริ่มทริป และ วันที่จบการเดินทาง ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  วันที่เริ่มทริป
                </label>
                <Input type="date" {...register("startDate")} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  วันที่จบการเดินทาง
                </label>
                <Input type="date" {...register("endDate")} />
              </div>
            </div>

            {/* ── แถวที่ 5: เวลาเริ่มเดินทาง และ เวลาสิ้นสุด ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  เวลาเริ่มเดินทาง
                </label>
                <Input
                  type="time"
                  {...register("startTime")}
                  defaultValue="08:00"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  เวลาสิ้นสุด
                </label>
                <Input
                  type="time"
                  {...register("endTime")}
                  defaultValue="17:00"
                />
              </div>
            </div>

            {/* ── แถวที่ 6: จำนวนคนขั้นต่ำ และ จำนวนคนสูงสุด ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  จำนวนคนขั้นต่ำ
                </label>
                <Input type="number" {...register("minPeople")} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  จำนวนคนสูงสุด
                </label>
                <Input type="number" {...register("maxPeople")} />
              </div>
            </div>

            {/* ── แถวที่ 7: จังหวัด และ ภาค ──────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  จังหวัด
                </label>
                <select {...register("province")} className={selectClass}>
                  <option value="">— เลือกจังหวัด —</option>
                  {THAI_PROVINCES.map(
                    (p: { name: string; value: string; region: string }) => (
                      <option key={p.value} value={p.value}>
                        {p.name}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  ภาค{" "}
                  <span className="text-xs text-gray-400 font-normal">
                    (เลือกจังหวัดแล้ว auto-fill)
                  </span>
                </label>
                <select {...register("region")} className={selectClass}>
                  <option value="">— ไม่ระบุ —</option>
                  {REGIONS.map((r: { value: string; label: string }) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 flex items-end pb-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  {...register("isActive")}
                  className="w-4 h-4 accent-teal-600 rounded"
                />
                <span className="text-sm font-semibold text-slate-700">
                  เปิดใช้งาน (Active)
                </span>
              </label>
            </div>

            {/* ── คำอธิบาย ──────────────────────────────────────── */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                คำอธิบายรายละเอียดทัวร์
              </label>
              <textarea
                {...register("description")}
                rows={4}
                className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="กรอกรายละเอียดแผนการเดินทางโดยสังเขป..."
              />
              {errors.description && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* ── รูปภาพ + Lists ────────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
              {/* ── รูปภาพ (ทั้ง create และ edit) ────────────────── */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-800">
                  รูปภาพหน้าปก/อัลบั้ม
                </label>

                {/* แสดงรูปเดิม (edit mode) — พร้อมปุ่มลบ */}
                {existingImages.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 font-medium">
                      รูปปัจจุบัน ({existingImages.length} รูป)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {existingImages.map((url, idx) => (
                        <div key={idx} className="relative group">
                          <img
                            src={
                              url.startsWith("http")
                                ? url
                                : `${process.env.NEXT_PUBLIC_S3_URL || "http://localhost:4566/tourthaihub-uploads"}/${url}`
                            }
                            alt={`Tour image ${idx + 1}`}
                            className="w-full h-24 object-cover rounded-lg border border-slate-200"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingImage(url)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                            title="ลบรูปนี้"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload รูปใหม่ */}
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-teal-500 transition-colors">
                  <Input
                    type="file"
                    multiple
                    accept="image/*"
                    className="cursor-pointer"
                    onChange={(e) => {
                      if (e.target.files) {
                        setImageFiles((prev) => [
                          ...prev,
                          ...Array.from(e.target.files!),
                        ]);
                      }
                    }}
                  />
                  <p className="text-[10px] text-slate-400 mt-2 font-medium">
                    {isEdit
                      ? "เพิ่มรูปภาพใหม่ (ต่อจากรูปเดิม)"
                      : "แนะนำขนาด 1200x800px • สูงสุด 10 รูป"}
                  </p>
                </div>

                {/* Preview รูปใหม่ */}
                {imageFiles.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {imageFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="relative group flex flex-col items-center gap-1 p-2 border rounded-lg bg-slate-50 text-[10px]"
                      >
                        <ImageIcon className="h-4 w-4 text-slate-400" />
                        <span className="truncate w-full text-center">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveNewImage(idx)}
                          className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── จุดเด่น ─────────────────────────────────────── */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-800">
                    จุดเด่นของทัวร์
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 py-0 border-teal-600 text-teal-600 hover:bg-teal-50"
                    onClick={() =>
                      openListModal(
                        "HIGHLIGHTS",
                        "จุดเด่น",
                        setHighlights,
                        highlights,
                      )
                    }
                  >
                    <Plus className="h-3 w-3 mr-1" /> เพิ่ม
                  </Button>
                </div>
                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2">
                  {highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center bg-teal-50/50 border border-teal-100 p-2 rounded-lg text-sm"
                    >
                      <span className="text-slate-700">{item}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveItem(setHighlights, highlights, idx)
                        }
                        className="text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {highlights.length === 0 && (
                    <p className="text-xs text-slate-400 italic">
                      ยังไม่ได้ระบุจุดเด่น
                    </p>
                  )}
                </div>
              </div>

              {/* ── สิ่งที่รวม ──────────────────────────────────── */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-800">
                    สิ่งที่รวมอยู่ด้วย
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 py-0 border-teal-600 text-teal-600 hover:bg-teal-50"
                    onClick={() =>
                      openListModal(
                        "INCLUDED",
                        "สิ่งที่รวม",
                        setIncluded,
                        included,
                      )
                    }
                  >
                    <Plus className="h-3 w-3 mr-1" /> เพิ่ม
                  </Button>
                </div>
                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2">
                  {included.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center bg-green-50/50 border border-green-100 p-2 rounded-lg text-sm"
                    >
                      <span className="text-slate-700">{item}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveItem(setIncluded, included, idx)
                        }
                        className="text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {included.length === 0 && (
                    <p className="text-xs text-slate-400 italic">
                      ยังไม่ได้ระบุสาระสำคัญ
                    </p>
                  )}
                </div>
              </div>

              {/* ── สิ่งที่ไม่รวม ───────────────────────────────── */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-800">
                    สิ่งที่ไม่รวมอยู่ด้วย
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 py-0 border-teal-600 text-teal-600 hover:bg-teal-50"
                    onClick={() =>
                      openListModal(
                        "EXCLUDED",
                        "สิ่งที่ไม่รวม",
                        setExcluded,
                        excluded,
                      )
                    }
                  >
                    <Plus className="h-3 w-3 mr-1" /> เพิ่ม
                  </Button>
                </div>
                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2">
                  {excluded.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center bg-orange-50/50 border border-orange-100 p-2 rounded-lg text-sm"
                    >
                      <span className="text-slate-700">{item}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveItem(setExcluded, excluded, idx)
                        }
                        className="text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {excluded.length === 0 && (
                    <p className="text-xs text-slate-400 italic">
                      ยังไม่ได้ระบุ
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ── Submit ────────────────────────────────────────── */}
            <div className="pt-6">
              <Button
                type="submit"
                className={`w-full h-12 text-lg font-bold shadow-lg ${isEdit ? "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20" : "bg-teal-600 hover:bg-teal-700 shadow-teal-500/20"}`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    กำลังดำเนินการ...
                  </span>
                ) : isEdit ? (
                  "อัปเดตข้อมูลทัวร์"
                ) : (
                  "ยืนยันการเพิ่มทัวร์ใหม่"
                )}
              </Button>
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
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  คำแนะนำยอดนิยม
                </label>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SUGGESTIONS[listModal.type].map((suggest) => (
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
                <p className="text-[10px] text-slate-400 font-medium italic">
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
