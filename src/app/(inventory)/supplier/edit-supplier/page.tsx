"use client"
import React, {useEffect, useState} from 'react'
import { useRouter } from 'next/navigation'
import { useSearchParams } from 'next/navigation'
import PageTitle from '@/components/compiled-components/page-title'
import { Card, CardTitle, CardContent } from '@/components/ui/card'
import { CustomButton } from '@/components/custom/custom-button'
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
import { CircleCheckBig, SaveOff } from 'lucide-react'
import LabelRequired from '@/components/custom/label-star'
import Loader from '@/app/(inventory)/loading'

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

interface Supplier {
  supplier_id: number;
  name: string;
  location: string;
  email: string;
  contact: string;
}

const EditSupplier = () => {

    const [supplier, setSupplier] = useState<Supplier | null>(null)
    const router = useRouter()
    const searchParams = useSearchParams()
    const supplierId = searchParams.get('id')
    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
        name: '',
        location: ''
        },
    })

    useEffect(() => {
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
  
    function onSubmit(data: z.infer<typeof FormSchema>) {
    // Handle form submission logic here
    console.log("Form submitted with data:", data);
    async function saveSupplier() {
      try{
        const response = await fetch('/api/suppliers/edit-supplier', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          // body: JSON.stringify(data),
          body: JSON.stringify({
            supplierId: supplierId,
            ...data
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Network response was not ok')
        }

        if(process.env.NEXT_PUBLIC_SUPPLIER_AUTO_RETURN === 'true') {
          router.replace('/supplier')
        }
        form.reset();
        console.log("settings: " + process.env.NEXT_PUBLIC_SUPPLIER_AUTO_RETURN);
      }catch(error){
        console.error("Error saving supplier:", error);
        toast.error("Failed to save supplier. Please try again.");
        return;
      }
    }

    saveSupplier();
    toast.success("Supplier saved successfully!");
  }

  return (
    <>
    {supplier ? 
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 grid grid-cols-3 space-x-6">
        <div className='col-span-3 flex items-center justify-between w-full'>
          <PageTitle>Edit Supplier</PageTitle>
          <div className='flex gap-2'>
            <CustomButton className='text-xs' href='/supplier' variant='outline'>
              <SaveOff />
              Discard
            </CustomButton>
            <CustomButton className='text-xs'
              onClick={form.handleSubmit(onSubmit)}>
              <CircleCheckBig />
              Save Supplier
            </CustomButton>
          </div>
        </div>
        <div className='space-y-6 col-span-2'>
          <div>
            <Card className='w-full'>
              <CardContent className='flex flex-col gap-4'>
                <CardTitle>Supplier Information</CardTitle>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className='mt-2'>
                        <FormLabel className='text-xs'>Name<LabelRequired /></FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Name of the supplier"
                            className='font-light text-xs'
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
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className='text-xs font-light' />
                      </FormItem>
                    )}
                  />
              </CardContent>
            </Card>
          </div>
        </div>
        
      </form>
    </Form>
    : <Loader />}
    </> 
  )
}

export default EditSupplier