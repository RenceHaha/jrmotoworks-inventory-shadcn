"use client"
import React, {useState, useEffect} from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import PageTitle from '@/components/compiled-components/page-title'
import { Card, CardTitle, CardContent } from '@/components/ui/card'
import { CustomInputCurrency } from '@/components/custom/custom-input-currency'
import { CustomButton } from '@/components/custom/custom-button'
import OtherTermsItem from '@/components/custom/other-terms-item'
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
import { CustomCombobox } from '@/components/custom/custom-combobox'
import { CircleCheckBig, SaveOff } from 'lucide-react'
import { OtherTermsPop } from '@/components/custom/other-terms-pop'
import LabelRequired from '@/components/custom/label-star'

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
    .optional(),
  supplier: z
    .string()
    .min(1, {
      message: "Supplier can't be empty.",
    }),
  unitPrice: z
    .string()
    .min(1, {
      message: "Unit price can't be empty.",
    }),
  sellingPrice: z
    .string()
    .min(1, {
      message: "Selling price can't be empty.",
    }),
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
  isNewUnitPrice: z
    .coerce
    .boolean(),
  isNewSellingPrice: z
    .coerce
    .boolean(),
  isNewSupplier: z
    .coerce
    .boolean(),
})

const NewEntry = () => {
  const [otherTerms, setOtherTerms] = useState<{ id: number, text: string }[]>([])
  const router = useRouter()
  const searchParams = useSearchParams()
  const id = searchParams.get('id') ?? ''
  const productName = searchParams.get('product-name') ?? ''
  const model = searchParams.get('model') ?? ''
  const brand = searchParams.get('brand') ?? ''
  const category = searchParams.get('category') ?? ''
  const supplier = searchParams.get('supplier') ?? ''
  const unitPrice = 0.00
  const sellingPrice = 0.00
  const qtyPerBox = searchParams.get('qty-per-box') ?? 0
  console.log(id);
  const handleAddOtherTerm = (text: string) => {
    setOtherTerms(prev => [...prev, { id: Date.now(), text }])
  }

  const handleRemoveOtherTerm = (id: number) => {
    setOtherTerms(prev => prev.filter(term => term.id !== id))
  }

  //RETRIEVE DATA FOR COMBO BOXES

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      productName: '',
      model: '',
      category: '',
      brand: '',
      supplier: '',
      unitPrice: '',
      sellingPrice: '',
      quantityPerBox: 0,
      boxQuantity: 0,
      partialQuantity: 0,
      isNewUnitPrice: false,
      isNewSellingPrice: false,
      isNewSupplier: false,
    },
  })

  
  useEffect(() => {
    form.reset({
      productName:String(productName),
      supplier:String(supplier),
      brand:String(brand),
      model:String(model),
      category:String(category),
      unitPrice:String(unitPrice),
      sellingPrice:String(sellingPrice),
      quantityPerBox:Number(qtyPerBox)
    })
  }, [productName, supplier, brand, model, category, unitPrice, sellingPrice, qtyPerBox, form]);
  

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    // console.log('clicked')
    toast("You submitted the following values", {
      description: (
        <pre className="mt-2 w-[320px] rounded-md bg-neutral-950 p-4">
          <code className="text-white">{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
    })
    try {
      const formValues = form.getValues();
      let payload = {
        ...formValues,
        variantId: id,
        unitPrice: Number(formValues.unitPrice),
        sellingPrice: Number(formValues.sellingPrice),
        quantityPerBox: Number(formValues.quantityPerBox),
        boxQuantity: Number(formValues.boxQuantity) || 0,
        partialQuantity: Number(formValues.partialQuantity) || 0,
        otherTerms: JSON.stringify(otherTerms.map(term => term.text)),
      };
      if(Number(form.getValues().unitPrice) !== Number(unitPrice)){
        payload = {
          ...payload,
          isNewUnitPrice: true
        }
      }
      if(Number(form.getValues().sellingPrice) !== Number(sellingPrice)){
        payload = {
          ...payload,
          isNewSellingPrice: true
        }
      }
      if(form.getValues().supplier !== supplier){
        payload = {
          ...payload,
          isNewSupplier: true
        }
      }
      console.log(payload)
      
      const response = await fetch('/api/products/add-stock', {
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
      console.log('Response: ', response.json());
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
          <PageTitle>Product Entry</PageTitle>
          <div className='flex gap-2'>
            <CustomButton className='text-xs' href='/products' variant='outline'>
              <SaveOff />
              Discard
            </CustomButton>
            <CustomButton className='text-xs' type='submit'>
            {/* <CustomButton className='text-xs' type='submit'> */}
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
                            readOnly={true}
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
                            readOnly={true}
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
                              placeholder="Name of the brand"
                              className="resize-none text-xs font-light"
                              readOnly={true}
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
                          <div className='flex items-center justify-between'>
                            <FormLabel className='text-xs'>Category<LabelRequired /></FormLabel>
                          </div>
                          <FormControl>
                            <Input
                              placeholder="Category of the product"
                              className="resize-none text-xs font-light"
                              readOnly={true}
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
                              value={field.value}
                              onChange={field.onChange}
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


          <div>
            <Card className='w-full'>
              <CardContent className='flex flex-col gap-4'>
                <CardTitle>Pricing and Quantity</CardTitle>
                  <div className="grid grid-cols-1 lg:grid-cols-3 space-x-2 mt-2">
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
                          <FormMessage className='text-xs font-light'/>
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
                              readOnly={true}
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
              </CardContent>
            </Card>
          </div>
        </div>

        <div className='space-y-6'>
          <Card className='w-full'>
            <CardContent className='flex flex-col gap-2.5 flex-wrap'>
              <CardTitle>Quantity Bought</CardTitle>
              <div className="grid grid-cols-1 lg:grid-cols-2 space-x-2 mt-2 items-center">
                <FormField
                  control={form.control}
                  name="boxQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-xs'>No. of Box</FormLabel>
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
                <FormField
                  control={form.control}
                  name="partialQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-xs'>Partial</FormLabel>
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
            </CardContent>
          </Card>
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

export default NewEntry