"use client"
import React, {useState} from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import { Card, CardTitle, CardContent } from '@/components/ui/card'
import { CustomInputCurrency } from '@/components/custom/custom-input-currency'
import { CategoryPop } from '@/components/custom/category-pop'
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
import { CircleCheckBig, SaveOff } from 'lucide-react'
import { OtherTermsPop } from '@/components/custom/other-terms-pop'
import LabelRequired from '@/components/custom/label-star'

const FormSchema = z.object({
  productName: z
    .string()
    .min(1, {
      message: "Product name can't be empty.",
    }),
  category: z
    .string()
    .min(1, {
      message: "Please select a type of product.",
    }),
  brand: z
    .string()
    .min(1, {
      message: "Please select a brand.",
    }),
  supplier: z
    .string()
    .min(1, {
      message: "Please select a supplier.",
    }),
  productDescription: z
    .string()
    .min(10, {
      message: "Bio must be at least 10 characters.",
    })
    .max(160, {
      message: "Bio must not be longer than 30 characters.",
    }),
  unitPrice: z
    .string()
    .min(0.01, {
      message: "Unit price can't be empty.",
    }),
  sellingPrice: z
    .string()
    .min(0.01, {
      message: "Selling price can't be empty.",
    }),
  quantityPerBox: z
    .string()
    .min(0.01, {
      message: "Qty/box can't be empty.",
    }),
  productCategory: z
    .string()
    .min(0.01, {
      message: "Category can't be empty.",
    }),
  partialQuantity: z
    .string(),
  boxQuantity: z
    .string(),
  profit: z
    .string(),
})

const productType = [
  {
    label: 'Air Cleaner',
    value: 'air cleaner'
  },
  {
    label: 'Gear Oil',
    value: 'gear oil'
  }
]

const NewProduct = () => {
  const [isSpecific, setIsSpecific] = useState(false)
  const [otherTerms, setOtherTerms] = useState<{ id: number, text: string }[]>([])

  const handleAddOtherTerm = (text: string) => {
    setOtherTerms(prev => [...prev, { id: Date.now(), text }])
  }

  const handleRemoveOtherTerm = (id: number) => {
    setOtherTerms(prev => prev.filter(term => term.id !== id))
  }


  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      productName: '',
      productDescription: '',
      category: '',
      brand: '',
      supplier: '',
      unitPrice: '',
      sellingPrice: '',
      quantityPerBox: '',
      productCategory: '',
      profit: '',
      boxQuantity: '',
      partialQuantity: '',
    },
  })
  
  function onSubmit(data: z.infer<typeof FormSchema>) {
    toast("You submitted the following values", {
      description: (
        <pre className="mt-2 w-[320px] rounded-md bg-neutral-950 p-4">
          <code className="text-white">{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 grid grid-cols-3 space-x-6">
        <div className='col-span-3 flex items-center justify-between w-full'>
          <PageTitle>New Product</PageTitle>
          <div className='flex gap-2'>
            <CustomButton className='text-xs' href='/warehouse' variant='outline'>
              <SaveOff />
              Discard
            </CustomButton>
            <CustomButton className='text-xs'>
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
                        <FormLabel className='text-xs'>Product name<LabelRequired /></FormLabel>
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
                  <div className='flex flex-wrap gap-4'>
                    <FormField
                      control={form.control}
                      name="brand"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='text-xs'>Brand<LabelRequired /></FormLabel>
                          <FormControl>
                            <CustomCombobox
                              data={productType}
                              fieldLabel="brand"
                              value={field.value}
                              onChange={field.onChange}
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
                              data={productType}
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
                  <FormField
                    control={form.control}
                    name="productDescription"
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
                        <FormMessage className='text-xs font-light'/>
                      </FormItem>
                    )}
                  />
                  <div className="flex items-center space-x-2">
                    <Label className='text-xs' htmlFor="specific-customer">For specific customer</Label>
                    <Switch id="specific-customer" 
                      onCheckedChange={() => { setIsSpecific(prev => !prev)}}/>
                  </div>
                  {isSpecific?
                    <FormField
                      control={form.control}
                      name="productDescription"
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
                          <FormMessage className='text-xs font-light'/>
                        </FormItem>
                      )}
                    /> : <></>}
              </CardContent>
            </Card>
          </div>


          <div>
            <Card className='w-full'>
              <CardContent className='flex flex-col gap-4'>
                <CardTitle>Pricing and Quantity</CardTitle>
                  <div className="grid grid-cols-1 lg:grid-cols-3 space-x-2 space-y-6 mt-2">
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
                      name="profit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='text-xs'>Profit</FormLabel>
                          <FormControl>
                            <CustomInputCurrency 
                              placeholder="0.00"
                              className='font-light text-xs'
                              disabled={true}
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
              <CardTitle className='flex justify-between items-center'>Category <CategoryPop /></CardTitle>
              <FormField
                control={form.control}
                name="productCategory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-xs'>Product Category<LabelRequired /></FormLabel>
                      <FormControl >
                        <CustomCombobox
                          data={productType}
                          fieldLabel="category"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      </FormControl>
                    <FormMessage className='text-xs font-light' />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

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
                  name="partialQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-xs'>Partial</FormLabel>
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

export default NewProduct