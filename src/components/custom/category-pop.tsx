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

export function CategoryPop() {
  const [open, setOpen] = useState(false)

  const handleConfirm = () => {
    // Do something like saving the category...
    // Then close the popover
    setOpen(false)
  }

  const handleCancel = () => {
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <CustomButton className='text-xs' 
            onClick={() => {
                setOpen(true)
            }}>
            <CirclePlus />
        </CustomButton>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="leading-none font-medium">New Category</h4>
            <p className="text-muted-foreground text-xs">
              Add a new category for a product.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="category-name" className="text-xs font-normal">Category name</Label>
              <Input
                id="category-name"
                placeholder="Category"
                className="h-8 text-xs"
              />
            </div>
            <div className="flex gap-2 items-center justify-end">
              <Button
                className="w-fit"
                variant="outline"
                onClick={handleCancel}
              >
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
