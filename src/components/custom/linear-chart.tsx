"use client"
import { Area, AreaChart, CartesianGrid } from "recharts"

import {
  CardContent,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

export const description = "A linear area chart"

const chartData = [
  { month: "January", desktop: 30 },
  { month: "February", desktop: 50 },
  { month: "March", desktop: 40 },
  { month: "April", desktop: 70 },
  { month: "May", desktop: 50 },
  { month: "June", desktop: 90 },
]

const chartConfig = (customColor: string) =>
  ({
    desktop: {
      label: "Desktop",
      color: customColor,
    },
  } satisfies ChartConfig)


export function ChartAreaLinear({className, graphColor} : {className?: string; graphColor?: string}) {
  return (
      <CardContent className={`${className} ${className?.includes('w-')? '' : 'w-2xs'} ${className?.includes('h-')? '' : 'h-2xs'}`}>
        <ChartContainer config={chartConfig(`${graphColor? `${graphColor}` : '#2d7cfa'}`)}>
          <AreaChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} horizontal={false}/>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" hideLabel />}
            />
            <defs>
              <linearGradient id="fillDesktop" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillMobile" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-mobile)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-mobile)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <Area
              dataKey="desktop"
              type="linear"
              fill="url(#fillDesktop)"
              fillOpacity={0.4}
              stroke="var(--color-desktop)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
  )
}
