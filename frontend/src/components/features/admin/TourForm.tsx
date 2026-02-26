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
import { useAuthStore } from "@/stores/authStore";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2, ImageIcon, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/admin.api";

// Define the schema based on backend DTO
const tourSchema = z.object({
  name: z.string().min(1, "กรุณากรอกชื่อทัวร์"),
  description: z.string().min(1, "กรุณากรอกคำอธิบาย"),
  price: z.coerce.number().min(0, "ราคาต้องมากกว่า 0"),
  duration: z.string().min(1, "กรุณากรอกระยะเวลา"),
  location: z.string().min(1, "กรุณากรอกสถานที่"),
  type: z.enum(["ONE_DAY", "PACKAGE"]),
  category: z.enum([
    "ADVENTURE",
    "RELAXATION",
    "CULTURAL",
    "NATURE",
    "HISTORICAL",
    "FOOD",
    "SHOPPING",
    "OTHER",
  ]),
  province: z.string().optional(),
  region: z
    .enum(["CENTRAL", "NORTH", "NORTHEAST", "EAST", "WEST", "SOUTH"])
    .optional(),
  minPeople: z.coerce.number().min(1, "จำนวนคนขั้นต่ำต้องอย่างน้อย 1"),
  maxPeople: z.coerce.number().min(1, "จำนวนคนสูงสุดต้องอย่างน้อย 1"),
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
  };
  isEdit?: boolean;
}

export default function TourForm({
  initialData,
  isEdit = false,
}: TourFormProps) {
  const { token } = useAuthStore();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [included, setIncluded] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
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

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        description: initialData.description,
        price: initialData.price,
        duration: initialData.duration,
        location: initialData.location,
        type: initialData.type,
        minPeople: initialData.minPeople,
        maxPeople: initialData.maxPeople,
        isActive: initialData.isActive,
      });
      setHighlights(
        typeof initialData.highlights === "string"
          ? JSON.parse(initialData.highlights)
          : initialData.highlights || [],
      );
      setIncluded(
        typeof initialData.included === "string"
          ? JSON.parse(initialData.included)
          : initialData.included || [],
      );
      setExcluded(
        typeof initialData.excluded === "string"
          ? JSON.parse(initialData.excluded)
          : initialData.excluded || [],
      );
    }
  }, [initialData, reset]);

  const onSubmit = async (data: TourFormValues) => {
    setIsLoading(true);
    try {
      if (isEdit) {
        // Update logic
        const updatePayload = {
          ...data,
          highlights,
          included,
          excluded,
        };
        await adminApi.updateTour(initialData!.id, updatePayload);
        toast.success("อัปเดตข้อมูลทัวร์เรียบร้อยแล้ว!");
      } else {
        // Create logic
        const formData = new FormData();
        formData.append("name", data.name);
        formData.append("description", data.description);
        formData.append("price", data.price.toString());
        formData.append("duration", data.duration);
        formData.append("location", data.location);
        formData.append("type", data.type);
        formData.append("category", data.category);
        if (data.province) formData.append("province", data.province);
        if (data.region) formData.append("region", data.region);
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
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          },
        );

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || "ล้มเหลวในการสร้างทัวร์");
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

  const handleAddItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    currentItems: string[],
    label: string,
  ) => {
    const item = prompt(`กรุณากรอกข้อมูล ${label}:`);
    if (item && item.trim() !== "") setter([...currentItems, item.trim()]);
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
    <Card className="max-w-4xl mx-auto my-8 shadow-md border-slate-200">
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
                placeholder="เช่น จังหวัดภูเก็ต, ประเทศไทย"
              />
              {errors.location && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.location.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                ราคา (บาท)
              </label>
              <Input type="number" {...register("price")} placeholder="2500" />
              {errors.price && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                ระยะเวลาทริป
              </label>
              <Input
                {...register("duration")}
                placeholder="เช่น 3 วัน 2 คืน หรือ 1 วัน"
              />
              {errors.duration && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.duration.message}
                </p>
              )}
            </div>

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

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                ประเภททัวร์
              </label>
              <select
                {...register("type")}
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="PACKAGE">แพ็คเกจทัวร์ (Package)</option>
                <option value="ONE_DAY">ทัวร์วันเดียว (One Day Trip)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                หมวดหมู่
              </label>
              <select
                {...register("category")}
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="ADVENTURE">ผจญภัย (Adventure)</option>
                <option value="RELAXATION">พักผ่อน (Relaxation)</option>
                <option value="CULTURAL">วัฒนธรรม (Cultural)</option>
                <option value="NATURE">ธรรมชาติ (Nature)</option>
                <option value="HISTORICAL">ประวัติศาสตร์ (Historical)</option>
                <option value="FOOD">อาหาร (Food)</option>
                <option value="SHOPPING">ช้อปปิ้ง (Shopping)</option>
                <option value="OTHER">อื่นๆ</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                จังหวัด
              </label>
              <Input
                {...register("province")}
                placeholder="เช่น กรุงเทพฯ, เชียงใหม่, ภูเก็ต"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                ภาค
              </label>
              <select
                {...register("region")}
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">— ไม่ระบุ —</option>
                <option value="CENTRAL">ภาคกลาง</option>
                <option value="NORTH">ภาคเหนือ</option>
                <option value="NORTHEAST">ภาคอีสาน</option>
                <option value="EAST">ภาคตะวันออก</option>
                <option value="WEST">ภาคตะวันตก</option>
                <option value="SOUTH">ภาคใต้</option>
              </select>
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
          </div>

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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            {!isEdit && (
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-800">
                  รูปภาพหน้าปก/อัลบั้ม
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-teal-500 transition-colors">
                  <Input
                    type="file"
                    multiple
                    accept="image/*"
                    className="cursor-pointer"
                    onChange={(e) => {
                      if (e.target.files) {
                        setImageFiles(Array.from(e.target.files));
                      }
                    }}
                  />
                  <p className="text-xs text-slate-400 mt-2">
                    อัปโหลดรูปภาพได้สูงสุด 10 รูป
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {imageFiles.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col items-center gap-1 p-2 border rounded-lg bg-slate-50 text-[10px]"
                    >
                      <ImageIcon className="h-4 w-4 text-slate-400" />
                      <span className="truncate w-full text-center">
                        {file.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
                    handleAddItem(setHighlights, highlights, "จุดเด่น")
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
                    handleAddItem(setIncluded, included, "สิ่งที่รวม")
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
                    handleAddItem(setExcluded, excluded, "สิ่งที่ไม่รวม")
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
                  <p className="text-xs text-slate-400 italic">ยังไม่ได้ระบุ</p>
                )}
              </div>
            </div>
          </div>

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
  );
}
