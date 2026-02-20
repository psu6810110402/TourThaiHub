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
import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2, ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";

// Define the schema based on backend DTO
const tourSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.coerce.number().min(0, "Price must be positive"),
  duration: z.string().min(1, "Duration is required"),
  location: z.string().min(1, "Location is required"),
  type: z.enum([
    "ADVENTURE",
    "RELAXATION",
    "CULTURAL",
    "NATURE",
    "HISTORICAL",
    "FOOD",
    "SHOPPING",
    "OTHER",
    "ONE_DAY", // ✅ เพิ่ม Enum ที่ตรงกับ DB ของคุณ
    "PACKAGE", // ✅ เพิ่ม Enum ที่ตรงกับ DB ของคุณ
  ]),
  minPeople: z.coerce.number().min(1, "Min people must be at least 1"),
  maxPeople: z.coerce.number().min(1, "Max people must be at least 1"),
  isActive: z.boolean().optional(),
});

type TourFormValues = z.infer<typeof tourSchema>;

export default function TourForm() {
  const { token } = useAuthStore();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [included, setIncluded] = useState<string[]>([]); // Added state for included
  const [excluded, setExcluded] = useState<string[]>([]); // Added state for excluded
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
      isActive: true,
      minPeople: 1,
      maxPeople: 10,
    },
  });

  const onSubmit = async (data: TourFormValues) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("price", data.price.toString());
      formData.append("duration", data.duration);
      formData.append("location", data.location);
      formData.append("type", data.type);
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
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api"}/tours`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`, // Let browser set Content-Type w/ boundary
          },
          body: formData,
        },
      );

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create tour");
      }

      toast.success("Tour created successfully!");
      reset();
      setImageFiles([]);
      setHighlights([]);
      setIncluded([]);
      setExcluded([]);
      router.push("/admin/tours"); // ไปหน้าตารางจัดการทัวร์ดีกว่าหน้า Home นะครับ
    } catch (error: unknown) {
      console.error("Submit Error:", error);
      if (error instanceof Error) {
        toast.error(error.message || "Error creating tour");
      } else {
        toast.error("Error creating tour");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    currentInit: string[],
  ) => {
    const item = prompt("Enter item:");
    if (item && item.trim() !== "") setter([...currentInit, item.trim()]);
  };

  const handleRemoveItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    currentInit: string[],
    index: number,
  ) => {
    const newItems = [...currentInit];
    newItems.splice(index, 1);
    setter(newItems);
  };

  return (
    <Card className="max-w-4xl mx-auto my-8">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Create New Tour</CardTitle>
        <CardDescription>
          Fill in the details to add a new tour package.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tour Name</label>
              <Input {...register("name")} placeholder="Beautiful Beach Tour" />
              {errors.name && (
                <p className="text-red-500 text-sm">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Location</label>
              <Input {...register("location")} placeholder="Phuket, Thailand" />
              {errors.location && (
                <p className="text-red-500 text-sm">
                  {errors.location.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Price (THB)</label>
              <Input type="number" {...register("price")} placeholder="2500" />
              {errors.price && (
                <p className="text-red-500 text-sm">{errors.price.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Duration</label>
              <Input {...register("duration")} placeholder="3 Days 2 Nights" />
              {errors.duration && (
                <p className="text-red-500 text-sm">
                  {errors.duration.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Min People</label>
              <Input type="number" {...register("minPeople")} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Max People</label>
              <Input type="number" {...register("maxPeople")} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <select
                {...register("type")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {[
                  "ONE_DAY",
                  "PACKAGE",
                  "ADVENTURE",
                  "RELAXATION",
                  "CULTURAL",
                  "NATURE",
                  "HISTORICAL",
                  "FOOD",
                  "SHOPPING",
                  "OTHER",
                ].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <textarea
              {...register("description")}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Detailed description of the tour..."
            />
            {errors.description && (
              <p className="text-red-500 text-sm">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Arrays: Images, Highlights, Included, Excluded */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Images Array */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Images (Upload)</label>
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files) {
                    setImageFiles(Array.from(e.target.files));
                  }
                }}
              />
              <div className="space-y-2 mt-2">
                {imageFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2 border rounded-md bg-slate-50"
                  >
                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs truncate flex-1">
                      {file.name} ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                ))}
                {imageFiles.length === 0 && (
                  <p className="text-xs text-muted-foreground italic">
                    No images selected
                  </p>
                )}
              </div>
            </div>

            {/* Highlights Array */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Highlights</label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddItem(setHighlights, highlights)}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>
              <ul className="list-disc list-inside text-sm space-y-1">
                {highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between items-center bg-muted/50 p-1 rounded"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveItem(setHighlights, highlights, idx)
                      }
                      className="text-destructive hover:text-destructive/80"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Included Array */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Included</label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddItem(setIncluded, included)}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>
              <ul className="list-disc list-inside text-sm space-y-1">
                {included.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between items-center bg-muted/50 p-1 rounded"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveItem(setIncluded, included, idx)
                      }
                      className="text-destructive hover:text-destructive/80"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Excluded Array */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Excluded</label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddItem(setExcluded, excluded)}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>
              <ul className="list-disc list-inside text-sm space-y-1">
                {excluded.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between items-center bg-muted/50 p-1 rounded"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveItem(setExcluded, excluded, idx)
                      }
                      className="text-destructive hover:text-destructive/80"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Creating..." : "Create Tour"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
