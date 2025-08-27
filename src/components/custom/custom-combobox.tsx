"use client"

import { useState, useEffect } from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";


type ComboboxItem = {
  value: string;
  label: string;
};

type Props = {
  apiEndpoint?: string;
  data?: ComboboxItem[];
  fieldLabel: string;
  value: string;
  onChange: (value: string) => void;
  disable?: boolean
};

export function CustomCombobox({
  apiEndpoint,
  data: initialData,
  fieldLabel,
  value,
  disable,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<ComboboxItem[]>(initialData || []);

  useEffect(() => {

    if (apiEndpoint) {
      const fetchData = async () => {
        try {
          const response = await fetch(apiEndpoint);
          const result = await response.json();
          setData(result);
        } catch (error) {
          console.error("Error fetching data for combobox:", error);
        }
      };
      fetchData();
    } else {
      setData(initialData || []);
    }
  }, [apiEndpoint, initialData]);

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild disabled={disable ?? false}>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="flex justify-between text-xs font-light"
        >
          {value
            ? data?.find((item) => item.value === value)?.label
            : `Select ${fieldLabel.toLowerCase()}`}
          <ChevronsUpDown className="opacity-50 ml-2 h-4 w-4 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0">
        <Command>
          <CommandInput
            placeholder={`Search ${fieldLabel.toLowerCase()}...`}
            className="h-9 text-xs font-light"
          />
          <CommandList className="font-light">
            <CommandEmpty>No {fieldLabel.toLowerCase()} found.</CommandEmpty>
            <CommandGroup>
              {data?.map((item) => (
                <CommandItem
                  className="text-xs"
                  key={item.value}
                  value={item.value}
                  onSelect={(currentValue) => {
                    onChange(currentValue === value ? "" : currentValue);
                    setOpen(false);
                  }}
                >
                  {item.label}
                  <Check
                    className={cn(
                      "ml-auto",
                      value === item.value ? "opacity-100" : "opacity-0"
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
