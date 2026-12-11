import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface ChartPoint {
  label: string;
  score: number;
  tajweedScore?: number | null;
}

export function StudentProgressChart({
  data,
  title = "Pronunciation & Tajweed Trend",
  subtitle = "Recent reading assessment scores out of 100",
}: {
  data: ChartPoint[];
  title?: string;
  subtitle?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{subtitle}</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[#e2dac4] bg-[#fbf9f2] text-sm text-[#526358]">
            Complete a voice reading assessment to populate your accuracy trend chart.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex h-48 items-end gap-3 rounded-xl border border-[#e2dac4] bg-[#fbf9f2] p-4">
              {data.slice(-10).map((point, idx) => {
                const height = Math.max(8, Math.min(100, point.score));
                const tajweedH =
                  point.tajweedScore !== null && point.tajweedScore !== undefined
                    ? Math.max(8, Math.min(100, point.tajweedScore))
                    : null;
                return (
                  <div key={idx} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                    <div className="flex w-full max-w-[44px] items-end justify-center gap-1 h-full">
                      <div
                        className="w-full rounded-t-md bg-[#0f5132] transition-all"
                        style={{ height: `${height}%` }}
                        title={`Overall: ${point.score}/100`}
                      />
                      {tajweedH !== null && (
                        <div
                          className="w-full rounded-t-md bg-[#c59b27] transition-all"
                          style={{ height: `${tajweedH}%` }}
                          title={`Tajweed: ${point.tajweedScore}/100`}
                        />
                      )}
                    </div>
                    <span className="truncate max-w-[56px] text-[10px] font-semibold text-[#526358]">
                      {point.label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-5 text-xs text-[#526358]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0f5132]" /> Overall Accuracy
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#c59b27]" /> Tajweed Score
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
