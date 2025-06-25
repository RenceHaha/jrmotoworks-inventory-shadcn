'use client'
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CustomButton } from "./custom-button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Check, CirclePlus, X } from "lucide-react"

interface OtherTermsPopProps {
  onAdd: (text: string) => void
}

export function OtherTermsPop({ onAdd }: OtherTermsPopProps) {
  const [open, setOpen] = useState(false)
  const [inputValue, setInputValue] = useState("")

  const handleConfirm = () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setInputValue("")
    setOpen(false)
  }

  const handleCancel = () => {
    setInputValue("")
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <CustomButton className="text-xs" onClick={() => setOpen(true)}>
          <CirclePlus />
        </CustomButton>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="leading-none font-medium">New Term</h4>
            <p className="text-muted-foreground text-xs">
              Add a new term for the product.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="term-name" className="text-xs font-normal">
                Term
              </Label>
              <Input
                id="term-name"
                placeholder="Enter a term"
                className="h-8 text-xs"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
            </div>
            <div className="flex gap-2 items-center justify-end">
              <Button className="w-fit" variant="outline" onClick={handleCancel}>
                <X />
              </Button>
              <Button className="w-fit" onClick={handleConfirm}>
                <Check />
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
