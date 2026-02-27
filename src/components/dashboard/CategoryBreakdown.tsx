// // src/components/dashboard/CategoryBreakdown.tsx
// import { useEffect, useState } from "react";
// import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
// import { categoryApi, Category } from "@/services/categoryApi";

// const COLORS = [
//   "hsl(160, 60%, 38%)",
//   "hsl(0, 72%, 58%)",
//   "hsl(38, 92%, 50%)",
//   "hsl(210, 60%, 50%)",
//   "hsl(280, 50%, 55%)",
//   "hsl(190, 70%, 42%)",
//   "hsl(340, 65%, 50%)",
//   "hsl(100, 45%, 45%)",
// ];

// export function CategoryBreakdown() {
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const fetchCategories = async () => {
//       try {
//         const res = await categoryApi.getAll();
//         // The API returns the categories in res.data
//         // Remove duplicate names
//         const unique = Array.from(new Map(res.data.map((cat: any) => [cat.name, cat])).values());
//         setCategories(unique);
//       } catch (err: any) {
//         setError(err.message || "Failed to load categories");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCategories();
//   }, []);

//   // Build chart data: just use name with dummy value
//   const chartData = categories.map((cat) => ({ name: cat.name, value: 1 }));

//   if (loading) {
//     return (
//       <div className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in">
//         <h3 className="font-heading text-lg font-semibold">Category Breakdown</h3>
//         <p className="mt-4 text-sm text-muted-foreground">Loading categories...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in">
//         <h3 className="font-heading text-lg font-semibold">Category Breakdown</h3>
//         <p className="mt-4 text-sm text-red-600">{error}</p>
//       </div>
//     );
//   }

//   if (categories.length === 0) {
//     return (
//       <div className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in">
//         <h3 className="font-heading text-lg font-semibold">Category Breakdown</h3>
//         <p className="mt-4 text-sm text-muted-foreground">No categories available</p>
//       </div>
//     );
//   }

//   return (
//     <div className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in">
//       <h3 className="font-heading text-lg font-semibold">Category Breakdown</h3>
//       <div className="mt-4 flex flex-col items-center gap-4 lg:flex-row">
//         {/* Pie Chart */}
//         <div className="h-52 w-52">
//           <ResponsiveContainer width="100%" height="100%">
//             <PieChart>
//               <Pie
//                 data={chartData}
//                 cx="50%"
//                 cy="50%"
//                 innerRadius={50}
//                 outerRadius={80}
//                 paddingAngle={3}
//                 dataKey="value"
//                 strokeWidth={0}
//               >
//                 {chartData.map((_, i) => (
//                   <Cell key={i} fill={COLORS[i % COLORS.length]} />
//                 ))}
//               </Pie>
//               <Tooltip
//                 formatter={(value, name) => [null, name]}
//                 contentStyle={{
//                   borderRadius: "0.5rem",
//                   border: "1px solid hsl(40 15% 90%)",
//                   fontSize: "0.8rem",
//                 }}
//               />
//             </PieChart>
//           </ResponsiveContainer>
//         </div>

//         {/* Legend */}
//         <div className="grid grid-cols-2 gap-x-6 gap-y-2">
//           {categories.map((cat, i) => (
//             <div key={cat.id} className="flex items-center gap-2">
//               <div
//                 className="h-3 w-3 rounded-full"
//                 style={{ backgroundColor: COLORS[i % COLORS.length] }}
//               />
//               <span className="text-sm text-muted-foreground">{cat.name}</span>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { categoryApi, Category } from "@/services/categoryApi";

const COLORS = [
  "hsl(160, 60%, 38%)",
  "hsl(0, 72%, 58%)",
  "hsl(38, 92%, 50%)",
  "hsl(210, 60%, 50%)",
  "hsl(280, 50%, 55%)",
  "hsl(190, 70%, 42%)",
  "hsl(340, 65%, 50%)",
  "hsl(100, 45%, 45%)",
];

export function CategoryBreakdown() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoryApi.getAll();

        console.log("CATEGORY API RAW RESPONSE:", res);

        // ✅ Handle both API shapes safely
        const categoryArray: Category[] = Array.isArray(res?.data)
          ? res.data
          : res?.data?.categories || [];

        // ✅ Remove duplicate category names
        const unique = Array.from(
          new Map(categoryArray.map((cat) => [cat.name, cat])).values()
        );

        setCategories(unique);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Failed to load categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Build chart data (dummy value = 1)
  const chartData = categories.map((cat) => ({
    name: cat.name,
    value: 1,
  }));

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in">
        <h3 className="font-heading text-lg font-semibold">Category Breakdown</h3>
        <p className="mt-4 text-sm text-muted-foreground">
          Loading categories...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in">
        <h3 className="font-heading text-lg font-semibold">Category Breakdown</h3>
        <p className="mt-4 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in">
        <h3 className="font-heading text-lg font-semibold">Category Breakdown</h3>
        <p className="mt-4 text-sm text-muted-foreground">
          No categories available
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in">
      <h3 className="font-heading text-lg font-semibold">Category Breakdown</h3>

      <div className="mt-4 flex flex-col items-center gap-4 lg:flex-row">
        {/* Pie Chart */}
        <div className="h-52 w-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {chartData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>

              <Tooltip
                formatter={(_, name) => [null, name]}
                contentStyle={{
                  borderRadius: "0.5rem",
                  border: "1px solid hsl(40 15% 90%)",
                  fontSize: "0.8rem",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          {categories.map((cat, i) => (
            <div key={cat.id} className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
              <span className="text-sm text-muted-foreground">
                {cat.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}