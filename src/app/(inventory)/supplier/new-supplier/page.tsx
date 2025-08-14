"use client"
import React from 'react'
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
  email: z
    .string()
    .min(1, {
      message: "Supplier email can't be empty.",
    })
    .email("Invalid email address"),
  contact: z
    .string()
    .min(1, {
      message: "Supplier contact can't be empty.",
    }),
})

const NewSupplier = () => {



  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: '',
      location: '',
      email: '',
      contact: '',
    },
  })
  
  function onSubmit(data: z.infer<typeof FormSchema>) {
    // Handle form submission logic here
    console.log("Form submitted with data:", data);
    async function saveSupplier() {
      try{
        const response = await fetch('/api/suppliers/new-supplier', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Network response was not ok')
        }

        if(process.env.NEXT_PUBLIC_SUPPLIER_AUTO_RETURN === 'true') {
          window.location.href = '/supplier'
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
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 grid grid-cols-3 space-x-6">
        <div className='col-span-3 flex items-center justify-between w-full'>
          <PageTitle>New Supplier</PageTitle>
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
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className='mt-2'>
                        <FormLabel className='text-xs'>Email<LabelRequired /></FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Supplier's email address"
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
                    name="contact"
                    render={({ field }) => (
                      <FormItem className='mt-2'>
                        <FormLabel className='text-xs'>Contact<LabelRequired /></FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Supplier's contact number"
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
  )
}

export default NewSupplier