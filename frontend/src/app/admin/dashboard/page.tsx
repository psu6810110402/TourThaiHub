"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import {
  Loader2,
  TrendingUp,
  Users,
  DollarSign,
  CalendarCheck,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export default function AdminDashboardPage() {
  // 1. Fetch KPIs with 15s polling
  const { data: kpis, isLoading: isKpisLoading } = useQuery({
    queryKey: ["admin", "kpis"],
    queryFn: adminApi.getKPIs,
    refetchInterval: 15_000,
  });

  // 2. Fetch Demographics
  const { data: demographics, isLoading: isDemoLoading } = useQuery({
    queryKey: ["admin", "demographics"],
    queryFn: adminApi.getDemographics,
    refetchInterval: 60_000 * 60, // 1 hour
  });

  // 3. Fetch Funnel
  const { data: funnel, isLoading: isFunnelLoading } = useQuery({
    queryKey: ["admin", "funnel"],
    queryFn: adminApi.getPromotionFunnel,
    refetchInterval: 60_000 * 60, // 1 hour
  });

  if (isKpisLoading || isDemoLoading || isFunnelLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-gray-900">
          แดชบอร์ด
        </h1>
        <p className="text-gray-500">ยินดีต้อนรับสู่ศูนย์จัดการทัวร์ของคุณ</p>
        <p className="text-xs text-gray-400 mt-1">
          อัปเดตล่าสุด:{" "}
          {kpis?.lastUpdated
            ? new Date(kpis.lastUpdated).toLocaleTimeString("th-TH")
            : "ไม่ระบุ"}{" "}
          (อัปเดตอัตโนมัติทุก 15 วินาที)
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">รายได้รวม</p>
            <h3 className="text-2xl font-bold text-gray-900">
              ฿{(kpis?.totalRevenue || 0).toLocaleString()}
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-full">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">
              ทัวร์ที่เปิดอยู่
            </p>
            <h3 className="text-2xl font-bold text-gray-900">
              {kpis?.activeTours || 0}
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-full">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">ที่ว่างคงเหลือ</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {kpis?.totalAvailableSeats || 0}
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-full">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">รอการตรวจสอบ</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {kpis?.pendingVerifications || 0}
            </h3>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Funnel Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">
            สถิติการใช้โปรโมชั่น
          </h3>
          <div className="h-80 w-full">
            {funnel && funnel.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnel}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="#00A99D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">
                ไม่มีข้อมูลโปรโมชั่น
              </div>
            )}
          </div>
        </div>

        {/* Demographics Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">
            ข้อมูลเชิงประชากรผู้เข้าร่วม
          </h3>
          <div className="h-80 w-full">
            {demographics && demographics.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={demographics}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {demographics.map(
                      (
                        entry: { name: string; value: number },
                        index: number,
                      ) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ),
                    )}
                  </Pie>
                  <RechartsTooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">
                ไม่มีข้อมูลประชากร
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
