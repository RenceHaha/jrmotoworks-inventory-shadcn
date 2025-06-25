"use client"

import * as React from "react"
import { Calendar1 } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { DateRange } from "react-day-picker"

export function CustomCalendarInput() {
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<DateRange | undefined>(undefined)

  const formatDate = (date: Date | undefined) =>
    date ? format(date, "dd MMM yyyy") : ""

  const getFormattedDateRange = () => {
    if (!date?.from) return "Select date"
    const from = formatDate(date.from)
    const to = date.to ? formatDate(date.to) : "..."
    return `${from} - ${to}`
  }

  const clearDates = () => {
    setDate(undefined)
  }

  return (
    <div className="flex gap-3">
      <Label htmlFor="date" className="px-1">
        Select period: 
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            id="date"
            className="w-fit justify-between font-normal"
          >
            <Calendar1 className="h-4 w-4" />
            {getFormattedDateRange()}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-4" align="start">
          <Calendar
            mode="range"
            selected={date}
            captionLayout="dropdown"
            onSelect={setDate}
          />
          <div className="mt-3 flex justify-between">
            <Button variant="ghost" size="sm" onClick={clearDates}>
              Clear
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
