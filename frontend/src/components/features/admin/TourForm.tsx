"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
  Info,
  DollarSign,
  Clock,
  MapPin,
  Sparkles,
  Layers,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/admin.api";
import {
  THAI_PROVINCES,
  CATEGORIES,
  getRegionByProvince,
} from "@/lib/thai-provinces";
import { PremiumSelect } from "@/components/ui/PremiumSelect";
import { PremiumDatePicker } from "@/components/ui/PremiumDatePicker";
import { PremiumTimePicker } from "@/components/ui/PremiumTimePicker";

// Custom Thai Baht Icon
const ThaiBahtSign = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M7 6h6a3 3 0 0 1 0 6H7V6Z" />
    <path d="M7 12h7a3 3 0 0 1 0 6H7v-6Z" />
    <path d="M11 4v16" />
  </svg>
);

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

const selectClass = "flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500";

const QUICK_SUGGESTIONS = {
  HIGHLIGHTS: ["พาเที่ยวครบทุกจุดสำคัญ", "ชมพระอาทิตย์ตกดิน", "อาหารทะเลสดๆ มื้อใหญ่", "ไกด์ท้องถิ่นผู้เชี่ยวชาญ", "เรือสปีดโบ๊ทส่วนตัว", "ถ่ายรูปสวยทุกมุม"],
  INCLUDED: ["รถรับ-ส่งโรงแรม", "ประกันคุมครองอุบัติเหตุ", "มัคคุเทศก์ (ไกด์)", "ค่าธรรมเนียมเข้าอุทยาน", "อาหารกลางวัน และน้ำดื่ม"],
  EXCLUDED: ["ทิปสำหรับไกด์และคนขับรถ", "ค่าใช้จ่ายส่วนตัวอื่นๆ", "เครื่องดื่มแอลกอฮอล์", "ภาษีมูลค่าเพิ่ม 7%"],
};

export default function TourForm({ initialData, isEdit = false }: TourFormProps) {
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
    control,
    formState: { errors },
  } = useForm<TourFormValues>({
    resolver: zodResolver(tourSchema),
    defaultValues: {
      type: "PACKAGE",
      category: "OTHER",
      isActive: true,
      minPeople: 1,
      maxPeople: 10,
    },
  });
  
  // Debug errors
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log("❌ Form Validation Errors:", errors);
    }
  }, [errors]);

  const watchedDuration = watch("duration");
  const watchedStartDate = watch("startDate");
  const selectedProvince = watch("province");

  useEffect(() => {
    if (watchedStartDate && watchedDuration) {
      const match = watchedDuration.match(/\d+/);
      if (match) {
        const days = parseInt(match[0]);
        const start = new Date(watchedStartDate);
        const end = new Date(start);
        end.setDate(start.getDate() + (days > 0 ? days - 1 : 0));
        setValue("endDate", end.toISOString().split("T")[0]);
      }
    }
  }, [watchedStartDate, watchedDuration, setValue]);

  useEffect(() => {
    if (selectedProvince) {
      const region = getRegionByProvince(selectedProvince);
      if (region) setValue("region", region);
    }
  }, [selectedProvince, setValue]);

  useEffect(() => {
    if (initialData) {
      // ✅ Sanitize data: Ensure required fields have at least empty strings
      // to avoid Zod validation errors on null/undefined values from DB
      reset({
        ...initialData,
        name: initialData.name || "",
        description: initialData.description || "",
        location: initialData.location || "",
        duration: initialData.duration || "",
        price: initialData.price ? Number(initialData.price) : 0,
        startDate: initialData.startDate ? new Date(initialData.startDate).toISOString().split("T")[0] : "",
        endDate: initialData.endDate ? new Date(initialData.endDate).toISOString().split("T")[0] : "",
        startTime: initialData.startTime || "",
        endTime: initialData.endTime || "",
        province: initialData.province || "",
        category: (initialData.category as any) || "OTHER",
        type: (initialData.type as any) || "PACKAGE",
      });

      const parseList = (val: any) => {
        if (Array.isArray(val)) return val;
        if (typeof val === "string") { try { return JSON.parse(val); } catch { return []; } }
        return [];
      };

      setExistingImages(parseList(initialData.images));
      setHighlights(parseList(initialData.highlights));
      setIncluded(parseList(initialData.included));
      setExcluded(parseList(initialData.excluded));
    }
  }, [initialData, reset]);

  const handleRemoveExistingImage = (imageUrl: string) => {
    setExistingImages((prev) => prev.filter((img) => img !== imageUrl));
    setRemovedImages((prev) => [...prev, imageUrl]);
  };

  const handleRemoveNewImage = (idx: number) => setImageFiles((prev) => prev.filter((_, i) => i !== idx));

  const onSubmit = async (data: TourFormValues) => {
    setIsLoading(true);
    try {
      const provinceEnum = THAI_PROVINCES.find((p) => p.name === data.province || p.value === data.province)?.value;
      const finalProvince = provinceEnum || data.province;

      if (isEdit) {
        // Send the desired final list of images (existing ones to keep)
        const { images: _unused, ...formData } = data as any;
        const payload = { 
          ...formData, 
          province: finalProvince, 
          highlights, 
          included, 
          excluded,
          images: existingImages // This ensures the DB list is updated to EXACTLY what the user sees
        };
        
        await adminApi.updateTour(initialData!.id, payload);
        
        // Clean up S3 for truly removed images
        if (removedImages.length > 0) {
          await adminApi.removeImages(initialData!.id, removedImages);
        }
        if (imageFiles.length > 0) {
          const formData = new FormData();
          imageFiles.forEach((f) => formData.append("images", f));
          await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tours/${initialData!.id}/images`, { method: "POST", credentials: "include", body: formData });
        }
        toast.success("อัปเดตเรียบร้อย!");
      } else {
        const formData = new FormData();
        Object.entries(data).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== "") {
            formData.append(key, String(val));
          }
        });
        if (finalProvince) {
          formData.set("province", finalProvince);
        }
        formData.append("highlights", JSON.stringify(highlights));
        formData.append("included", JSON.stringify(included));
        formData.append("excluded", JSON.stringify(excluded));
        imageFiles.forEach((f) => formData.append("images", f));

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tours`, { method: "POST", credentials: "include", body: formData });
        if (!res.ok) throw new Error("สร้างทัวร์ไม่สำเร็จ");
        toast.success("สร้างทัวร์สำเร็จ!");
      }
      router.push("/admin/tours");
      router.refresh();
    } catch (err: any) {
      console.error("❌ Submission Error:", err);
      toast.error(err.message || "เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setIsLoading(false);
    }
  };

  const onInvalid = (errors: any) => {
    console.log("❌ Invalid Form:", errors);
    toast.error("กรุณากรอกข้อมูลให้ครบถ้วนและถูกต้อง");
  };

  const openListModal = (type: any, label: string, setter: any, currentItems: string[]) => {
    setListModal({ isOpen: true, type, label, setter, currentItems });
    setModalInput("");
  };

  const handleModalAdd = () => {
    if (modalInput.trim() && listModal) {
      listModal.setter((prev) => [...prev, modalInput.trim()]);
      setModalInput("");
    }
  };

  const handleSuggestionClick = (text: string) => {
    if (!listModal) return;
    if (listModal.type === "HIGHLIGHTS") setHighlights(prev => [...prev, text]);
    if (listModal.type === "INCLUDED") setIncluded(prev => [...prev, text]);
    if (listModal.type === "EXCLUDED") setExcluded(prev => [...prev, text]);
  };

  const handleRemoveItem = (setter: any, current: string[], idx: number) => setter(current.filter((_, i) => i !== idx));

  return (
    <div className="max-w-5xl mx-auto my-8 px-4">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">{isEdit ? "แก้ไขทัวร์" : "สร้างทัวร์ใหม่"}</h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-2">กรุณาตรวจสอบข้อมูลทั้งหมดก่อนการบันทึก</p>
      </div>

      <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white/80 backdrop-blur-xl">
        <CardContent className="p-0">
          <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
            <div className="divide-y divide-slate-100">
              {/* SECTION 1 */}
              <div className="p-10 lg:p-14 space-y-10">
                <h2 className="text-2xl font-black flex items-center gap-3"><Info className="text-teal-500" /> ข้อมูลเบื้องต้น</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase">ชื่อทัวร์</label>
                    <Input {...register("name")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold px-6" />
                    {errors.name && <p className="text-rose-500 text-xs font-bold">{errors.name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">หมวดหมู่</label>
                    <Controller
                      name="category"
                      control={control}
                      render={({ field }) => (
                        <PremiumSelect
                          value={field.value}
                          onChange={field.onChange}
                          options={CATEGORIES.map(c => ({ label: c.label, value: c.value }))}
                          placeholder="เลือกหมวดหมู่"
                          className="w-full"
                        />
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">ประเภททัวร์</label>
                    <Controller
                      name="type"
                      control={control}
                      render={({ field }) => (
                        <PremiumSelect
                          value={field.value}
                          onChange={field.onChange}
                          options={[
                            { label: "แพ็คเกจทัวร์ (Package)", value: "PACKAGE" },
                            { label: "ทัวร์วันเดียว (One Day Trip)", value: "ONE_DAY" },
                            { label: "พรีเมียม (Premium Choice)", value: "PREMIUM" },
                          ]}
                          placeholder="เลือกประเภททัวร์"
                          className="w-full"
                        />
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase">สถานที่</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                      <Input {...register("location")} className="h-14 pl-12 rounded-2xl bg-slate-50 border-none font-bold" />
                    </div>
                    {errors.location && <p className="text-rose-500 text-xs font-bold mt-1">{errors.location.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">จังหวัด</label>
                    <Controller
                      name="province"
                      control={control}
                      render={({ field }) => (
                        <PremiumSelect
                          value={field.value || ""}
                          onChange={field.onChange}
                          options={THAI_PROVINCES.map(p => ({ label: p.name, value: p.value }))}
                          placeholder="เลือกจังหวัด"
                          className="w-full"
                        />
                      )}
                    />
                    {errors.province && <p className="text-rose-500 text-xs font-bold mt-1">{errors.province.message}</p>}
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase">คำอธิบาย</label>
                    <textarea {...register("description")} rows={4} className="w-full rounded-[2rem] bg-slate-50 border-none p-6 font-bold outline-none" />
                    {errors.description && <p className="text-rose-500 text-xs font-bold mt-1">{errors.description.message}</p>}
                  </div>
                </div>
              </div>

              {/* SECTION 2 */}
              <div className="p-10 lg:p-14 space-y-10 bg-slate-50/30">
                <h2 className="text-2xl font-black flex items-center gap-3"><Clock className="text-amber-500" /> ข้อมูลค่าใช้จ่ายและกำหนดการ</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">ราคา (บาท)</label>
                    <div className="relative">
                      <ThaiBahtSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500" />
                      <Input type="number" {...register("price")} className="h-14 pl-12 rounded-2xl bg-slate-50 border-none font-black text-lg focus:bg-white transition-all" />
                    </div>
                    {errors.price && <p className="text-rose-500 text-xs font-bold mt-1">{errors.price.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase">ระยะเวลา</label>
                    <Input {...register("duration")} placeholder="เช่น 3 วัน 2 คืน" className="h-14 rounded-2xl bg-slate-50 border-none font-bold px-6" />
                    {errors.duration && <p className="text-rose-500 text-xs font-bold mt-1">{errors.duration.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase">จำนวนคนขั้นต่ำ</label>
                    <Input type="number" {...register("minPeople")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold px-6" />
                    {errors.minPeople && <p className="text-rose-500 text-xs font-bold mt-1">{errors.minPeople.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase">จำนวนคนสูงสุด</label>
                    <Input type="number" {...register("maxPeople")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold px-6" />
                    {errors.maxPeople && <p className="text-rose-500 text-xs font-bold mt-1">{errors.maxPeople.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Controller
                      name="startDate"
                      control={control}
                      render={({ field }) => (
                        <PremiumDatePicker
                          label="เริ่มวันที่"
                          value={field.value || ""}
                          onChange={field.onChange}
                          className="w-full"
                        />
                      )}
                    />
                    <Controller
                      name="endDate"
                      control={control}
                      render={({ field }) => (
                        <PremiumDatePicker
                          label="สิ้นสุดวันที่"
                          value={field.value || ""}
                          onChange={field.onChange}
                          className="w-full"
                          align="right"
                        />
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Controller
                      name="startTime"
                      control={control}
                      render={({ field }) => (
                        <PremiumTimePicker
                          label="เวลาเริ่ม"
                          value={field.value || ""}
                          onChange={field.onChange}
                          className="w-full"
                        />
                      )}
                    />
                    <Controller
                      name="endTime"
                      control={control}
                      render={({ field }) => (
                        <PremiumTimePicker
                          label="เวลาสิ้นสุด"
                          value={field.value || ""}
                          onChange={field.onChange}
                          className="w-full"
                          align="right"
                        />
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3 */}
              <div className="p-10 lg:p-14 space-y-10">
                <h2 className="text-2xl font-black flex items-center gap-3"><Sparkles className="text-purple-500" /> รายละเอียดและรูปภาพ</h2>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                  <div className="space-y-6">
                    <label className="text-xs font-black text-slate-500 uppercase flex justify-between">รูปภาพอัลบั้ม <span>{existingImages.length + imageFiles.length} รูป</span></label>
                    <div className="grid grid-cols-3 gap-3">
                      {/* Existing Images */}
                      {existingImages.map((u) => (
                        <div key={u} className="relative aspect-square rounded-2xl overflow-hidden border group">
                          <img 
                            src={u.startsWith("http") ? u : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/${u}`} 
                            className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                            alt="Tour"
                          />
                          <button 
                            type="button" 
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleRemoveExistingImage(u);
                            }} 
                            className="absolute top-1.5 right-1.5 bg-rose-500 text-white p-1.5 rounded-xl opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all backdrop-blur-sm shadow-lg active:scale-95 z-20"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      
                      {/* New Image Previews */}
                      {imageFiles.map((file, i) => (
                        <div key={`new-${i}`} className="relative aspect-square rounded-2xl overflow-hidden border border-teal-200 group bg-teal-50/20">
                          <img 
                            src={URL.createObjectURL(file)} 
                            className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                            alt="Preview"
                          />
                          <div className="absolute top-1.5 left-1.5 px-2 py-0.5 bg-emerald-500 text-[8px] font-black text-white rounded-full uppercase tracking-tighter shadow-sm">NEW</div>
                          <button 
                            type="button" 
                            onClick={() => handleRemoveNewImage(i)} 
                            className="absolute top-1.5 right-1.5 bg-rose-500/90 text-white p-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm shadow-lg active:scale-90"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}

                      {/* Upload Button */}
                      <div className="relative border-2 border-dashed border-slate-200 rounded-2xl aspect-square flex flex-col items-center justify-center bg-slate-50/50 hover:bg-white hover:border-teal-400 hover:shadow-xl transition-all group">
                        <input 
                          type="file" 
                          multiple 
                          accept="image/*"
                          className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                          onChange={e => e.target.files && setImageFiles(prev => [...prev, ...Array.from(e.target.files!)])} 
                        />
                        <div className="p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
                          <Plus className="w-5 h-5 text-slate-400 group-hover:text-teal-500" />
                        </div>
                        <p className="text-[9px] font-black text-slate-400 mt-2 uppercase tracking-widest group-hover:text-teal-600">เพิ่มรูปภาพ</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {[
                      { l: "ไฮไลท์", s: highlights, set: setHighlights, t: "HIGHLIGHTS" },
                      { l: "สิ่งที่รวม", s: included, set: setIncluded, t: "INCLUDED" },
                      { l: "ไม่รวม", s: excluded, set: setExcluded, t: "EXCLUDED" },
                    ].map(item => (
                      <div key={item.t} className="space-y-3">
                        <div className="flex justify-between items-center"><label className="text-xs font-black text-slate-500">{item.l}</label><Button type="button" variant="ghost" size="sm" onClick={() => openListModal(item.t, item.l, item.set, item.s)}><Plus className="w-3 h-3" /></Button></div>
                        <div className="flex flex-wrap gap-2">
                          {item.s.map((txt, i) => <div key={i} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-lg text-xs font-bold flex gap-2">{txt} <button type="button" onClick={() => handleRemoveItem(item.set, item.s, i)}><X className="w-3" /></button></div>)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status Toggle Restored */}
                <div className="pt-8 mt-4 border-t border-slate-100">
                  <label className="bg-slate-50/50 p-8 rounded-[2.5rem] border-2 border-dashed border-slate-100 flex items-center justify-between cursor-pointer hover:bg-white hover:border-teal-500 transition-all group">
                    <div className="flex items-center gap-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-sm ${watch("isActive") ? "bg-teal-500 text-white shadow-teal-500/20" : "bg-slate-200 text-slate-400"}`}>
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="font-black text-slate-900 text-lg">เปิดใช้งานทัวร์นี้ทันที</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">
                          สถานะปัจจุบัน: {watch("isActive") ? <span className="text-teal-600">กำลังออนไลน์</span> : <span className="text-rose-500">ปิดชั่วคราว</span>}
                        </p>
                      </div>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative transition-colors ${watch("isActive") ? "bg-teal-500" : "bg-slate-300"}`}>
                      <input type="checkbox" {...register("isActive")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                      <motion.div
                        animate={{ x: watch("isActive") ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="p-8 lg:p-10 border-t sticky bottom-0 bg-white/90 backdrop-blur-md flex justify-between items-center z-50">
              <Button type="button" variant="ghost" onClick={() => router.push("/admin/tours")} className="font-bold"><ChevronLeft /> ย้อนกลับ</Button>
              <Button type="submit" disabled={isLoading} className="h-14 px-12 rounded-2xl bg-teal-600 text-white font-black shadow-xl hover:bg-teal-700">
                {isLoading ? <Loader2 className="animate-spin" /> : <><Layers className="w-5 h-5 mr-2" /> {isEdit ? "บันทึกการแก้ไข" : "สร้างทัวร์ใหม่"}</>}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Modal */}
      {listModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg p-8 shadow-2xl">
            <h3 className="text-xl font-black mb-6">จัดการ{listModal.label}</h3>
            <div className="flex gap-2 mb-6">
              <Input value={modalInput} onChange={e => setModalInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), handleModalAdd())} placeholder="กรอกข้อมูล..." className="h-12" />
              <Button onClick={handleModalAdd} className="bg-slate-900 h-12">เพิ่ม</Button>
            </div>
            <div className="flex flex-wrap gap-2 mb-8">
              {QUICK_SUGGESTIONS[listModal.type].map(s => <button key={s} type="button" onClick={() => handleSuggestionClick(s)} className="px-3 py-1.5 border rounded-full text-xs font-bold hover:bg-teal-50">+ {s}</button>)}
            </div>
            <Button onClick={() => setListModal(null)} className="w-full h-12 rounded-xl">เสร็จเรียบร้อย</Button>
          </div>
        </div>
      )}
    </div>
  );
}
