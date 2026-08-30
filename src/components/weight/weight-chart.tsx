"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function WeightChart({
  data,
  goal,
}: {
  data: { recordedOn: string; weightKg: number; rollingAverage: number | null }[];
  goal: number | null;
}) {
  if (!data.length)
    return (
      <div className="grid min-h-64 place-items-center rounded-xl border border-dashed border-[var(--border)] text-[var(--muted)]">
        Add entries to see your trend.
      </div>
    );
  return (
    <div
      className="h-80 w-full"
      role="img"
      aria-label={`Weight history with ${data.length} daily points${goal ? ` and a ${goal} kilogram goal` : ""}.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 8 }}>
          <CartesianGrid stroke="#e9e5e2" vertical={false} />
          <XAxis
            dataKey="recordedOn"
            tick={{ fill: "#817c78", fontSize: 12 }}
            minTickGap={32}
          />
          <YAxis
            domain={["dataMin - 2", "dataMax + 2"]}
            tick={{ fill: "#817c78", fontSize: 12 }}
            unit=" kg"
            width={64}
          />
          <Tooltip
            formatter={(value) => [`${Number(value).toFixed(2)} kg`]}
            contentStyle={{ border: "1px solid #e9e5e2", borderRadius: 12 }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="weightKg"
            name="Daily weight"
            stroke="#c84b4b"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="rollingAverage"
            name="7-day average"
            stroke="#817c78"
            strokeWidth={2}
            dot={false}
            connectNulls
          />
          {goal !== null && (
            <ReferenceLine
              y={goal}
              label="Goal"
              stroke="#166534"
              strokeDasharray="5 5"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
