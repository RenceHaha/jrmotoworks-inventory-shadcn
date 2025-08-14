"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type ComboboxItem = {
  type_id: string;
  type_name: string;
};

type Props = {
  data?: ComboboxItem[];
  fieldLabel: string;
  value: string;
  onChange: (value: string) => void;
};

export function ComboTypes({ data, fieldLabel, value, onChange }: Props) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="flex justify-between text-xs font-light"
        >
          {value
            ? data?.find((item) => item.type_name === value)?.type_name
            : `Select ${fieldLabel.toLowerCase()}`}
          <ChevronsUpDown className="opacity-50 ml-2 h-4 w-4 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0">
        <Command>
          <CommandInput placeholder={`Search ${fieldLabel.toLowerCase()}...`} className="h-9 text-xs font-light" />
          <CommandList className="font-light">
            <CommandEmpty>No {fieldLabel.toLowerCase()} found.</CommandEmpty>
            <CommandGroup>
              {data?.map((item) => (
                <CommandItem
                  className="text-xs"
                  key={item.type_id}
                  value={item.type_id}
                  onSelect={(currentValue) => {
                    onChange(currentValue === value ? "" : currentValue);
                    setOpen(false);
                  }}
                >
                  {item.type_name}
                  <Check
                    className={cn(
                      "ml-auto",
                      value === item.type_name ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
