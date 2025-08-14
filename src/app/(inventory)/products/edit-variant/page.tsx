"use client"
import React, { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import PageTitle from '@/components/compiled-components/page-title';
import { Card, CardTitle, CardContent } from '@/components/ui/card';
import { CustomButton } from '@/components/custom/custom-button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from '@/components/ui/input';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { CustomCombobox } from '@/components/custom/custom-combobox';
import { CircleCheckBig, SaveOff } from 'lucide-react';
import LabelRequired from '@/components/custom/label-star';
import { CustomInputCurrency } from '@/components/custom/custom-input-currency';

const FormSchema = z.object({
  productName: z.string(),
  model: z.string().optional(),
  brand: z.string(),
  category: z.string(),
  description: z.string().optional(),
  quantityPerBox: z.coerce.number(),
  otherTerms: z.string().optional(),
  sellingPrice: z.coerce.number().min(0, "Selling price must be positive"),
  unitPrice: z.coerce.number().min(0, "Unit price must be positive"),
  supplier: z.string().optional(),
});

const EditVariantPage = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('id');
    
    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            productName: '',
            model: '',
            brand: '',
            category: '',
            description: '',
            quantityPerBox: 0,
            otherTerms: '',
            sellingPrice: 0,
            unitPrice: 0,
            supplier: '',
        },
    });

    useEffect(() => {
        const fetchData = async () => {
            if (id) {
                try {
                    const res = await fetch('/api/products/variant-info', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id }),
                    });
                    if (!res.ok) {
                        throw new Error('Failed to fetch variant data');
                    }
                    const data = await res.json();
                    form.reset(data);
                } catch (error) {
                    console.error(error);
                    toast.error("Failed to load variant details.");
                }
            }
        };
        fetchData();
    }, [id, form]);

    async function onSubmit(data: z.infer<typeof FormSchema>) {
        try {
            const payload = {
                id: Number(id),
                supplier: data.supplier,
                selling_price: data.sellingPrice,
                unit_price: data.unitPrice,
            };
    
            const response = await fetch('/api/products/edit-variant', {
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
                    throw new Error(errorData.details || errorData.error || 'Network response was not ok');
                } catch {
                    throw new Error(errorText || 'An unknown error occurred');
                }
            }
            
            toast.success("Variant saved successfully!");
            router.replace('/products');

        } catch (error) {
            if (error instanceof Error) {
                console.error("Error saving variant:", error.message);
                toast.error(error.message);
            } else {
                console.error("An unexpected error occurred:", error);
                toast.error("An unexpected error occurred.");
            }
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 grid grid-cols-3 space-x-6">
                <div className='col-span-3 flex items-center justify-between w-full'>
                    <PageTitle>Edit Product Variant</PageTitle>
                    <div className='flex gap-2'>
                        <CustomButton className='text-xs' href='/products' variant='outline'>
                            <SaveOff />
                            Discard
                        </CustomButton>
                        <CustomButton className='text-xs' type='submit'>
                            <CircleCheckBig />
                            Save Variant
                        </CustomButton>
                    </div>
                </div>
                <div className='space-y-6 col-span-2'>
                    <Card className='w-full'>
                        <CardContent className='flex flex-col gap-4'>
                            <CardTitle>General Information</CardTitle>
                            <FormField
                                control={form.control}
                                name="productName"
                                render={({ field }) => (
                                <FormItem className='mt-2'>
                                    <FormLabel className='text-xs'>Product Name</FormLabel>
                                    <FormControl>
                                    <Input 
                                        readOnly
                                        className='font-light text-xs cursor-default'
                                        {...field}
                                    />
                                    </FormControl>
                                    <FormMessage className='text-xs font-light' />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="model"
                                render={({ field }) => (
                                <FormItem className='mt-2'>
                                    <FormLabel className='text-xs'>Motor Model</FormLabel>
                                    <FormControl>
                                    <Input 
                                        readOnly
                                        className='font-light text-xs cursor-default'
                                        {...field}
                                    />
                                    </FormControl>
                                    <FormMessage className='text-xs font-light' />
                                </FormItem>
                                )}
                            />
                            <div className='flex flex-wrap gap-4'>
                                <FormField
                                control={form.control}
                                name="brand"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel className='text-xs'>Brand</FormLabel>
                                    <FormControl>
                                        <Input
                                            readOnly
                                            className="resize-none text-xs font-light cursor-default"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage className='text-xs font-light'/>
                                    </FormItem>
                                )}
                                />
                                <FormField
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel className='text-xs'>Category</FormLabel>
                                    <FormControl>
                                        <Input
                                            readOnly
                                            className="resize-none text-xs font-light cursor-default"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage className='text-xs font-light'/>
                                    </FormItem>
                                )}
                                />
                                <FormField
                                    control={form.control}
                                    name="supplier"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel className='text-xs'>Supplier<LabelRequired /></FormLabel>
                                        <FormControl>
                                            <CustomCombobox
                                            apiEndpoint="/api/combo/suppliers"
                                            fieldLabel="supplier"
                                            value={field.value || ''}
                                            onChange={field.onChange}
                                            />
                                        </FormControl>
                                        <FormMessage className='text-xs font-light'/>
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel className='text-xs'>Product Description</FormLabel>
                                    <FormControl>
                                    <Textarea
                                        readOnly
                                        className="resize-none text-xs font-light cursor-default"
                                        {...field}
                                    />
                                    </FormControl>
                                    <FormMessage className='text-xs font-light'/>
                                </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                </div>
                <div className='space-y-6'>
                    <Card className='w-full'>
                        <CardContent className='flex flex-col gap-4'>
                            <CardTitle>Pricing</CardTitle>
                            <div className="grid grid-cols-1 lg:grid-cols-2 space-x-2 mt-2">
                                <FormField
                                    control={form.control}
                                    name="unitPrice"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel className='text-xs'>Unit Price<LabelRequired /></FormLabel>
                                        <FormControl>
                                            <CustomInputCurrency 
                                            placeholder="0.00"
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
                                    name="sellingPrice"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel className='text-xs'>Selling Price<LabelRequired /></FormLabel>
                                        <FormControl>
                                            <CustomInputCurrency
                                            placeholder="0.00"
                                            className='font-light text-xs'
                                            {...field}
                                            />
                                        </FormControl>
                                        <FormMessage className='text-xs font-light'/>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>
        </Form>
    )
}

export default EditVariantPage;