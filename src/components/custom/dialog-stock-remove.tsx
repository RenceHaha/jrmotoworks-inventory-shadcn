'use client'
import { useSearchParams } from "next/navigation"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import React, { useState } from 'react'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from '@/components/ui/input'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import LabelRequired from '@/components/custom/label-star'

const FormSchema = z.object({
  quantity: z
    .coerce
    .number()
    .min(1, {
      message: "Quantity is required.",
    }),
})

type props = {
    children?: React.ReactNode
    apiUrl: string
    currentPath: string,
    onSuccess?: () => void
}

export function DialogStockRemove({children, apiUrl, currentPath, onSuccess} : props) {

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const searchParams = useSearchParams()

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
          quantity: 0,
        },
    })

    async function onSubmit() {
        try {
          const formValues = form.getValues();
          const payload = {
            ...formValues,
            id: searchParams.get('id'),
            quantity: Number(formValues.quantity),
          };
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          });
              
          if (!response.ok) {
            const errorText = await response.text();
            try {
              const errorData = JSON.parse(errorText);
              setIsDialogOpen(false);
              toast.warning(errorData.message)
              return
              // throw new Error(errorData.details || errorData.error || 'Network response was not ok');
            } catch {
              throw new Error(errorText || 'An unknown error occurred');
            }
          }

          toast.success("Stock removed successfully!");

          window.history.replaceState(null, '', currentPath)
          if(onSuccess){
            onSuccess()
          }
          setIsDialogOpen(false);
        } catch (error) {
          if (error instanceof Error) {
            console.error("Error removing stocks:", error.message);
            toast.error(error.message);
          } else {
            console.error("An unexpected error occurred:", error);
            toast.error("An unexpected error occurred.");
          }
          return;
        }
      }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <AlertDialogTrigger asChild onClick={() => setIsDialogOpen(true)}>
                    {children}
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Remove stocks</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will reduce the amount of stock in the inventory.
                    </AlertDialogDescription>

                    <FormField
                        control={form.control}
                        name="quantity"
                        render={({ field }) => (
                        <FormItem className='mt-2'>
                            <FormLabel className='text-xs'>Stock Quantity to Remove<LabelRequired /></FormLabel>
                                <FormControl>
                                    <Input 
                                    placeholder="Number of stocks"
                                    className='font-light text-xs'
                                    type="number"
                                    {...field}
                                />
                            </FormControl>
                        <FormMessage className='text-xs font-light' />
                        </FormItem>
                        )}
                    />
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => {window.history.replaceState(null, '', currentPath)}}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={form.handleSubmit(onSubmit)}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
                </AlertDialog>
            </form>
        </Form>
    )
}
