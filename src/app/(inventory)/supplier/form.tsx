"use client"
import React, {useEffect, useState} from 'react'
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
import { Skeleton } from '@/components/ui/skeleton'
import { DrawerFooter, DrawerClose, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
import { CircleCheckBig } from 'lucide-react'
import { Trash2 } from 'lucide-react'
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
import { useRef } from 'react'


const FormSchema = z.object({
  name: z
    .string()
    .min(1, {
      message: "Supplier name can't be empty.",
    }),
  location: z
    .string()
    .min(1, {
      message: "Supplier location can't be empty.",
    }),
})

interface SupplierObj {
  supplier_id: number;
  name: string;
  location: string;
}

type SupplierPayload = z.infer<typeof FormSchema> & {
    supplierId?: string | null; 
};

const SupplierForm = ({refetch} : {refetch: ()=> void}) => {
    const closeButton = useRef<HTMLButtonElement>(null)
    const [supplier, setSupplier] = useState<SupplierObj | null>(null)
    const [mode, setMode] = useState<string | null>(null);
    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
          name: '',
          location: '',
        },
    })

    const supplierId = localStorage.getItem("supplierID")
    if(!supplierId) console.log("No supplierID in the local storage")

        useEffect(() => {
            const modeFromStorage = localStorage.getItem("mode");
            setMode(modeFromStorage);
            const fetchData = async () => {
              console.log(supplierId)
                const res = await fetch('/api/suppliers/supplier', {
                    method: 'POST',
                    headers: {
                        'Content-Type' : 'application/json',
                    },
                    body: JSON.stringify({ supplierId })
                });
                
                const fetchedSupplier = await res.json()
                console.log(fetchedSupplier);
                if (fetchedSupplier.length > 0) {
                  setSupplier(fetchedSupplier[0]);
                }
            };
            fetchData();
        }, [supplierId]);
    
        useEffect(() => {
            if (supplier) {
              form.reset(supplier);
            }
        }, [supplier, form]);
      
        async function onSubmit(data: z.infer<typeof FormSchema>) {
        // Handle form submission logic here
            console.log("Form submitted with data:", data);
            async function saveSupplier() {
            try{
                let apiUrl = ""
                switch(mode){
                    case "Edit" 
                        : apiUrl = "/api/suppliers/edit-supplier"
                        break;
                    case "Remove"
                        : apiUrl = "/api/suppliers/remove-supplier"
                        break;
                }

                
                const payload: SupplierPayload = {
                    ...data,
                }

                if(mode !== "Add"){
                    payload.supplierId = supplierId
                }
                
                const response = await fetch( apiUrl , {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    // body: JSON.stringify(data),
                    body: JSON.stringify(payload),
                })
        
                if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Network response was not ok')
                }
                
                form.reset();
            }catch(error){
                console.error("Error saving supplier:", error);
                toast.error("Failed to save supplier. Please try again.");
                return;
            }
            }
            localStorage.removeItem("mode")
            localStorage.removeItem("supplierID")
            await saveSupplier();
            refetch();
            closeButton.current?.click()
            toast.success(mode === 'Edit' ? `Supplier's information has been updated` : 'Successfully removed the supplier');
        }

    if(!supplier){
        return (
            <>
                <DrawerHeader className="text-left">
                    <DrawerTitle>{mode ?? ""} Supplier</DrawerTitle>
                    <DrawerDescription>{mode === "Edit" ? "Changes won't be saved until you click the save button." : "Deleting a supplier will remove it's record. Proceed with caution."}</DrawerDescription>
                </DrawerHeader>
                <div className='flex flex-col h-full'>
                    <div className='flex flex-col gap-4 px-4'>
                        <div className='flex flex-col gap-2'>
                            <Skeleton className='h-7 w-20'/>
                            <Skeleton className='h-12 w-full'/>
                        </div>
                        <div className='flex flex-col gap-2'>
                            <Skeleton className='h-7 w-20'/>
                            <Skeleton className='h-12 w-full'/>
                        </div>
                    </div>
                    <DrawerFooter className="pt-2">
                        <DrawerClose asChild>
                            <Button variant={mode === 'Remove' ? 'destructive' : 'default'} type='submit'>
                                {mode === 'Edit' ? 'Save Changes' : 'Remove'}
                                {mode === 'Edit' ? 
                                    <CircleCheckBig />
                                : 
                                    <Trash2 />}
                            </Button>
                        </DrawerClose>
                        <DrawerClose asChild>
                            <Button variant="outline">{mode === 'Edit' ? 'Discard' : 'Cancel'}</Button>
                        </DrawerClose>
                    </DrawerFooter>
                </div>
            </>
        )
    }
    return (
        <Form {...form}>
            <DrawerHeader className="text-left">
                <DrawerTitle>{mode ?? ""} Supplier</DrawerTitle>
                <DrawerDescription>{mode === "Edit" ? "Changes won't be saved until you click the save button." : "Deleting a supplier will remove it's record. Proceed with caution."}</DrawerDescription>
            </DrawerHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col h-full'>
                <div className='px-4 flex-col gap-2 flex'>
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                        <FormItem className='mt-2'>
                            <FormLabel className='text-xs'>Supplier Name<LabelRequired /></FormLabel>
                            <FormControl>
                            <Input 
                                placeholder="Name of the supplier"
                                className='font-light text-xs'
                                readOnly={mode === 'Remove' ? true : false}
                                {...field}
                            />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                        <FormItem className='mt-2'>
                            <FormLabel className='text-xs'>Location<LabelRequired /></FormLabel>
                            <FormControl>
                            <Input 
                                placeholder="Supplier's location"
                                className='font-light text-xs'
                                readOnly={mode === 'Remove' ? true : false}
                                {...field}
                            />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                        </FormItem>
                        )}
                    />
                </div>
                <DrawerFooter className="pt-2">
                        {mode === 'Remove' ? 
                        <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant={'destructive'}>Remove <Trash2 /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will remove the
                                information about the supplier.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction className="hover:bg-destructive" onClick={form.handleSubmit(onSubmit)}>Continue</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                        </AlertDialog>
                        :
                        
                        <DrawerClose asChild>
                            <Button type='submit'>Confirm <CircleCheckBig /></Button>
                        </DrawerClose>
                        }
                        
                    <DrawerClose ref={closeButton} asChild>
                        <Button variant="outline">Cancel</Button>
                    </DrawerClose>
                </DrawerFooter>
            </form>
        </Form>
    )
}

export default SupplierForm