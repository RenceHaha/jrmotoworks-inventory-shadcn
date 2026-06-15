"use client"
import React, { useState } from 'react'
import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { useRouter } from 'next/navigation'
import PageTitle from '@/components/compiled-components/page-title'
import { Card, CardTitle, CardContent } from '@/components/ui/card'
import { CustomButton } from '@/components/custom/custom-button'
import OtherTermsItem from '@/components/custom/other-terms-item'
import { Label } from '@/components/ui/label'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { CustomCombobox } from '@/components/custom/custom-combobox'
import { CircleCheckBig, SaveOff, Package, Ruler, HelpCircle } from 'lucide-react'
import { OtherTermsPop } from '@/components/custom/other-terms-pop'
import LabelRequired from '@/components/custom/label-star'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { STOCK_TYPE_OPTIONS, UNITS_OF_MEASURE } from '@/lib/stock-types'


const FormSchema = z.object({
    productName: z
        .string()
        .min(1, {
            message: "Product name can't be empty.",
        }),
    model: z
        .string()
        .optional()
    ,
    category: z
        .string()
        .min(1, {
            message: "Category can't be empty.",
        }),
    brand: z
        .string()
        .min(1, {
            message: "Brand can't be empty.",
        }),
    description: z
        .string()
        .max(160, {
            message: "Description must not be longer than 160 characters.",
        }),
    customer: z
        .string()
        .optional(),
    quantityPerBox: z
        .coerce
        .number()
        .min(0, {
            message: "Qty/box can't be empty.",
        }),
    partialQuantity: z
        .coerce
        .number()
        .optional(),
    boxQuantity: z
        .coerce
        .number()
        .optional(),
    stockType: z
        .string()
        .optional(),
    unitOfMeasure: z
        .string()
        .optional(),
})


const productCategory = [
    {
        label: 'Oil',
        value: 'Oils'
    },
    {
        label: 'Motor Part',
        value: 'Parts'
    }
]

const EditProduct = () => {
    const [isSpecific, setIsSpecific] = useState(false)
    const [otherTerms, setOtherTerms] = useState<{ id: number, text: string }[]>([])
    const [brandName, setBrandName] = useState(false)
    const router = useRouter()
    const searchParams = useSearchParams()
    const id = searchParams.get('id')

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            productName: '',
            model: '',
            description: '',
            category: '',
            brand: '',
            customer: '',
            quantityPerBox: 0,
            boxQuantity: 0,
            partialQuantity: 0,
            stockType: 'counted',
            unitOfMeasure: 'pcs',
        },
    })

    useEffect(() => {
        const fetchData = async () => {
            if (id) {
                try {
                    const res = await fetch('/api/products/product-info', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id }),
                    });
                    if (!res.ok) {
                        throw new Error('Failed to fetch product data');
                    }
                    const data = await res.json();
                    form.reset(data);
                    if (data.otherTerms) {
                        try {
                            const parsedTerms = JSON.parse(data.otherTerms);
                            setOtherTerms(parsedTerms.map((text: string, index: number) => ({ id: Date.now() + index, text })));
                        } catch (e) {
                            console.error("Failed to parse otherTerms", e);
                        }
                    }
                } catch (error) {
                    console.error(error);
                    toast.error("Failed to load product details.");
                }
            }
        };
        fetchData();
    }, [id, form]);

    const handleAddOtherTerm = (text: string) => {
        setOtherTerms(prev => [...prev, { id: Date.now(), text }])
    }

    const handleRemoveOtherTerm = (id: number) => {
        setOtherTerms(prev => prev.filter(term => term.id !== id))
    }

    //RETRIEVE DATA FOR COMBO BOXES
    async function onSubmit(data: z.infer<typeof FormSchema>) {
        toast("You submitted the following values", {
            description: (
                <pre className="mt-2 w-[320px] rounded-md bg-neutral-950 p-4">
                    <code className="text-white">{JSON.stringify(data, null, 2)}</code>
                </pre>
            ),
        })
        const {
            productName,
            brand,
            category,
        } = form.getValues()
        if (!productName || !brand || !category) {
            toast.error("Please fill in all required fields.")
            return
        }
        console.log(form.getValues())
        try {
            const formValues = form.getValues();
            const payload = {
                ...formValues,
                productId: id,
                qtyPerBox: Number(formValues.quantityPerBox),
                boxQty: Number(formValues.boxQuantity) || 0,
                partialQty: Number(formValues.partialQuantity) || 0,
                otherTerm: JSON.stringify(otherTerms.map(term => term.text)),
            };

            const response = await fetch('/api/products/edit-product', {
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

            toast.success("Product saved successfully!");
            router.replace('/products')

        } catch (error) {
            if (error instanceof Error) {
                console.error("Error saving product:", error.message);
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 grid grid-cols-3 space-x-6">
                <div className='col-span-3 flex items-center justify-between w-full'>
                    <PageTitle>Edit Product</PageTitle>
                    <div className='flex gap-2'>
                        <CustomButton className='text-xs' href='/products' variant='outline'>
                            <SaveOff />
                            Discard
                        </CustomButton>
                        {/* <CustomButton className='text-xs' type='submit'> */}
                        <CustomButton className='text-xs' type='submit'>
                            <CircleCheckBig />
                            Save Product
                        </CustomButton>
                    </div>
                </div>
                <div className='space-y-6 col-span-2'>
                    <div>
                        <Card className='w-full'>
                            <CardContent className='flex flex-col gap-4'>
                                <CardTitle>General Information</CardTitle>
                                <FormField
                                    control={form.control}
                                    name="productName"
                                    render={({ field }) => (
                                        <FormItem className='mt-2'>
                                            <FormLabel className='text-xs'>Product Name<LabelRequired /></FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Name of the product"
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
                                    name="model"
                                    render={({ field }) => (
                                        <FormItem className='mt-2'>
                                            <FormLabel className='text-xs'>Motor Model</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Model of the motor"
                                                    className='font-light text-xs'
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
                                                <div className='flex items-center justify-between'>
                                                    <FormLabel className='text-xs'>Brand<LabelRequired /></FormLabel>
                                                    <Switch id="brand-switch"
                                                        onCheckedChange={() => { setBrandName(prev => !prev) }} />
                                                </div>
                                                <FormControl>
                                                    {!brandName ?
                                                        <CustomCombobox
                                                            apiEndpoint="/api/combo/brands"
                                                            fieldLabel="brand"
                                                            value={field.value || ''}
                                                            onChange={field.onChange}
                                                        /> :
                                                        <Input
                                                            placeholder="Name of the brand"
                                                            className="resize-none text-xs font-light"
                                                            {...field}
                                                        />}
                                                </FormControl>
                                                <FormMessage className='text-xs font-light' />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="category"
                                        render={({ field }) => (
                                            <FormItem>
                                                <div className='flex items-center justify-between'>
                                                    <FormLabel className='text-xs'>Category<LabelRequired /></FormLabel>
                                                </div>
                                                <FormControl>
                                                    <CustomCombobox
                                                        data={productCategory}
                                                        fieldLabel="category"
                                                        value={field.value || ''}
                                                        onChange={field.onChange}
                                                    />
                                                </FormControl>
                                                <FormMessage className='text-xs font-light' />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="quantityPerBox"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className='text-xs'>Quantity Per Box<LabelRequired /></FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="0"
                                                        type='number'
                                                        className='font-light text-xs'
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className='text-xs font-light' />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className='flex flex-wrap gap-4 mt-4'>
                                    <FormField
                                        control={form.control}
                                        name="stockType"
                                        render={({ field }) => (
                                            <FormItem className='min-w-[150px]'>
                                                <FormLabel className='text-xs flex items-center gap-1'>
                                                    Stock Type
                                                    <span className='text-muted-foreground' title='Counted: regular items, Uncounted: items to count later, Measured: sold by unit (meters, kg, etc.)'>
                                                        <HelpCircle className='h-3 w-3' />
                                                    </span>
                                                </FormLabel>
                                                <FormControl>
                                                    <Select value={field.value} onValueChange={field.onChange}>
                                                        <SelectTrigger className="text-xs">
                                                            <SelectValue placeholder="Select stock type" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {STOCK_TYPE_OPTIONS.map((option) => (
                                                                <SelectItem key={option.value} value={option.value} className="text-xs">
                                                                    <div className="flex items-center gap-2">
                                                                        {option.value === 'counted' && <Package className="h-3 w-3" />}
                                                                        {option.value === 'uncounted' && <HelpCircle className="h-3 w-3" />}
                                                                        {option.value === 'measured' && <Ruler className="h-3 w-3" />}
                                                                        {option.label}
                                                                    </div>
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </FormControl>
                                                <FormMessage className='text-xs font-light' />
                                            </FormItem>
                                        )}
                                    />
                                    {form.watch('stockType') === 'measured' && (
                                        <FormField
                                            control={form.control}
                                            name="unitOfMeasure"
                                            render={({ field }) => (
                                                <FormItem className='min-w-[150px]'>
                                                    <FormLabel className='text-xs'>Unit of Measure<LabelRequired /></FormLabel>
                                                    <FormControl>
                                                        <Select value={field.value} onValueChange={field.onChange}>
                                                            <SelectTrigger className="text-xs">
                                                                <SelectValue placeholder="Select unit" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {UNITS_OF_MEASURE.map((unit) => (
                                                                    <SelectItem key={unit.value} value={unit.value} className="text-xs">
                                                                        {unit.label} ({unit.symbol})
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </FormControl>
                                                    <FormMessage className='text-xs font-light' />
                                                </FormItem>
                                            )}
                                        />
                                    )}
                                </div>
                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>

                                            <FormLabel className='text-xs'>Product Description</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Description about the product"
                                                    className="resize-none text-xs font-light"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage className='text-xs font-light' />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex items-center space-x-2">
                                    <Label className='text-xs' htmlFor="customer-switch">For specific customer</Label>
                                    <Switch id="customer-switch"
                                        onCheckedChange={() => { setIsSpecific(prev => !prev) }} />
                                </div>
                                {isSpecific ?
                                    <FormField
                                        control={form.control}
                                        name="customer"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className='text-xs'>Customer<LabelRequired /></FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Name of the customer"
                                                        className="resize-none text-xs font-light"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className='text-xs font-light' />
                                            </FormItem>
                                        )}
                                    /> : <></>}
                            </CardContent>
                        </Card>
                    </div>

                </div>

                <div className='space-y-6'>
                    <Card className='w-full'>
                        <CardContent className='flex flex-col gap-2.5 flex-wrap'>
                            <CardTitle className='flex justify-between items-center'>
                                Other Terms <OtherTermsPop onAdd={handleAddOtherTerm} />
                            </CardTitle>
                            <div id='other-terms' className='w-full min-h-[10vh] border p-1 rounded-md text-xs flex flex-wrap gap-2'>
                                {otherTerms.map(term => (
                                    <OtherTermsItem key={term.id} onClick={() => handleRemoveOtherTerm(term.id)}>
                                        {term.text}
                                    </OtherTermsItem>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>
        </Form>
    )
}

export default EditProduct