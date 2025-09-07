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
import { Switch } from '@/components/ui/switch'
import { CustomCombobox } from '@/components/custom/custom-combobox'
import { Textarea } from '@/components/ui/textarea'
import { CustomInputCurrency } from '@/components/custom/custom-input-currency'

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
    .optional(),
  description: z
    .string()
    .max(160, {
      message: "Description must not be longer than 160 characters.",
    }),
  customer: z
    .string()
    .optional(),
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
    .min(0, {
      message: "No negative quantity allowed"
    })
    .optional(),
  boxQuantity: z
    .coerce
    .number()
    .min(0, {
      message: "No negative quantity allowed"
    })
    .optional(),
  removeQuantity: z
    .coerce
    .number()
    .min(1, "Minimum quantity is 1")
    .optional(),
})


interface ProductObj {
    variant_id: number;
    productName: string;
    supplier: string | null;
    model: string | null;
    description: string | null;
    category: string;
    brand: string | null;
    unitPrice: number;
    sellingPrice: number;
    quantityPerBox: number | 0;
}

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

const ProductForm = ({refetch} : {refetch: ()=> void}) => {
    const closeButton = useRef<HTMLButtonElement>(null)
    const [product, setProduct] = useState<ProductObj | null>(null)
    const [mode, setMode] = useState<string | null>(null);
    const [brandName, setBrandName] = useState(false);
    const [supplierName, setSupplierName] = useState(false);
    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            productName: '',
            model: '',
            description: '',
            category: '',
            brand: '',
            supplier: '',
            unitPrice: '',
            sellingPrice: '',
            quantityPerBox: 0,
            boxQuantity: 0,
            partialQuantity: 0,
            removeQuantity: 0,
        },
    })
    let id: string
    let apiURL: string
    const variantId = localStorage.getItem("variantID")
    const productId = localStorage.getItem("productID")
    console.log("Stored variant id: ",variantId);
    if(variantId) {
      console.log("variantID is present in the local storage")
      console.log('Entering variant form')
      id = variantId
      apiURL = '/api/products/variant-info'
    }else if(productId){
      console.log("productID is present in the local storage")
      console.log("Entering product form")
      id = productId
      apiURL = '/api/products/product-info'
    }else{
      console.log("variantID and productID are both missing")
      id = ""
      apiURL = ""
    }

        useEffect(() => {
            
            const modeFromStorage = localStorage.getItem("mode");
            setMode(modeFromStorage);
            const fetchData = async () => {
              console.log('fetching info about id: ', id)
                const res = await fetch(apiURL, {
                    method: 'POST',
                    headers: {
                        'Content-Type' : 'application/json',
                    },
                    body: JSON.stringify({ id })
                });
                
                const fetchedInfo = await res.json()
                console.log(fetchedInfo);
                if (fetchedInfo) {
                    setProduct(fetchedInfo);
                }
            };
            fetchData();
        }, [id, apiURL]);
        
        useEffect(() => {
            if (product) {
                form.reset({
                    productName: product.productName,
                    model: product.model || '',
                    category: product.category,
                    brand: product.brand || '',
                    supplier: product.supplier || '',
                    description: product.description || '',
                    unitPrice: String(product.unitPrice),
                    sellingPrice: String(product.sellingPrice),
                    quantityPerBox: product.quantityPerBox,
                });
            }
        }, [product, form]);
      
        async function onSubmit(data: z.infer<typeof FormSchema>) {
            console.log("Form submitted with data:", data);
            async function apiCall() {
                try{
                    let apiUrl = ""
                    switch(mode){
                        case "Add Stock" : 
                            apiUrl = "/api/products/add-stock"
                            break;
                        case "Edit Variant" : 
                            apiUrl = "/api/products/edit-variant"
                            break;
                        case "Remove Stock" : 
                            apiUrl = "/api/products/remove-stock"
                            break;
                        case "New Variant" :
                            apiUrl = "/api/products/new-variant"
                            break;
                    }

                    const payload = {
                        ...data,
                        id: mode === "New Variant" ? productId : variantId
                    };
                    
                    const response = await fetch(apiUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(payload),
                    });

                    if (!response.ok) {
                        const errorData = await response.json()
                        throw new Error(errorData.error || 'Network response was not ok')
                    }
                    
                    form.reset();
                }catch(error){
                    console.error("Error:", error);
                    toast.error("Failed to process request. Please try again.");
                    return;
                }
            }

            if(mode === "Remove Stock" && (form.getValues().removeQuantity || 0) > Number(localStorage.getItem("stocks"))){
              toast.error("Quantity can't be greater than the stocks")
              return
            }
            let message
            const boxQty = Number(form.getValues()?.boxQuantity) | 0;
            const qtyPerBox = Number(form.getValues()?.quantityPerBox) | 0;
            const partialQty = Number(form.getValues()?.partialQuantity) | 0;
            const productName = form.getValues().productName;
            const totalQuantity = boxQty * qtyPerBox + partialQty
            switch(mode){
                case "Add Stock" : 
                    message = `Added ${totalQuantity} unit(s) to ${productName}`;
                    break;
                case "Edit Variant" :
                    message = "Changes saved"
                    break;
                case "Remove Stock" :
                    message = `Removed ${form.getValues()?.removeQuantity} unit(s) for ${productName}`
                    break;
                case "New Variant" :
                    message = `A new variant was added to ${productName}`
            }
            await apiCall();
            refetch();
            toast.success(message);
            closeButton.current?.click()
        }

    if(!product){
        return (
            <>
                <DrawerHeader className="text-left">
                    <DrawerTitle>{mode ?? ""}</DrawerTitle>
                    <DrawerDescription>{mode === "Edit Variant" ? "Changes won't be saved until you click the save button." : "Deleting a product will remove it's record. Proceed with caution."}</DrawerDescription>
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
                <DrawerTitle>{mode ?? ""}</DrawerTitle>
                <DrawerDescription>{mode === "Edit Variant" ? "Changes won't be saved until you click the save button." : "Deleting a supplier will remove it's record. Proceed with caution."}</DrawerDescription>
            </DrawerHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col h-full'>
                <div className='px-4 flex-col gap-2 flex'>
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
                                disabled={mode === "Edit Product" ? false : true}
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
                                disabled={mode === "Edit Product" ? false : true}
                                {...field}
                            />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                        </FormItem>
                        )}
                    />
                    <FormField
                      control={form.control}
                      name="brand"
                      render={({ field }) => (
                        <FormItem>
                          <div className='flex items-center justify-between'>
                            <FormLabel className='text-xs'>Brand</FormLabel>
                            <Switch id="brand-switch"
                                disabled={mode === "Edit Product" ? false : true}
                                onCheckedChange={() => { setBrandName(prev => !prev)}}/>
                          </div>
                          <FormControl>
                            {!brandName ?
                              <CustomCombobox
                              apiEndpoint="/api/combo/brands"
                              fieldLabel="brand"
                              value={field.value ?? ""}
                              disable={mode === "Edit Product" ? false : true}
                              onChange={field.onChange}
                            /> :
                              <Input
                                placeholder="Name of the brand"
                                className="resize-none text-xs font-light"
                                {...field}
                              />}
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
                            <CustomCombobox
                              data={productCategory}
                              fieldLabel="category"
                              value={field.value}
                              onChange={field.onChange}
                              disable={mode === "Edit Product" ? false : true}
                            />
                          </FormControl>
                          <FormMessage className='text-xs font-light'/>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="supplier"
                      disabled={mode === 'Remove Stock' ? true : false}
                      render={({ field }) => (
                        <FormItem>
                          <div className='flex items-center justify-between'>
                          <FormLabel className='text-xs'>Supplier</FormLabel>
                            <Switch id="supplier-switch"
                                disabled={mode === 'Remove Stock' ? true : false}
                                onCheckedChange={() => { setSupplierName(prev => !prev)}}/>
                          </div>
                          <FormControl>
                            {!supplierName ?
                              <CustomCombobox
                                apiEndpoint="/api/combo/suppliers"
                                fieldLabel="supplier"
                                value={field.value ?? ""}
                                disable={mode === 'Remove Stock' ? true : false}
                                onChange={field.onChange}
                            /> :
                              <Input
                                placeholder="Name of the supplier"
                                className="resize-none text-xs font-light"
                                {...field}
                              />}
                          </FormControl>
                          <FormMessage className='text-xs font-light'/>
                        </FormItem>
                      )}
                    />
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
                                disabled={mode === "Edit Product" ? false : true}
                                {...field}
                            />
                            </FormControl>
                            <FormMessage className='text-xs font-light'/>
                        </FormItem>
                        )}
                    />
                    <FormField
                      control={form.control}
                      name="unitPrice"
                      disabled={mode === 'Remove Stock' ? true : false}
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
                      disabled={mode === 'Remove Stock' ? true : false}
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
                              placeholder="0"
                              type='number'
                              className='font-light text-xs'
                              disabled={mode === "Edit Product" ? false : true}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className='text-xs font-light' />
                        </FormItem>
                      )}
                    />



                    {/* for adding new stocks */}
                    {mode === 'Add Stock' ?
                    <>
                      <FormField
                        control={form.control}
                        name="boxQuantity"
                        disabled={form.getValues("quantityPerBox") ? false : true}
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
                      )}/>
                    </>
                    : mode === "Remove Stock" ?
                    <>
                      <FormField
                        control={form.control}
                        name="removeQuantity"
                        render={({ field }) => (
                          <FormItem>
                          <FormLabel className='text-xs'>Remove Quantity</FormLabel>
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
                      )}/>
                    </>
                    :""}
                </div>
                <DrawerFooter className="pt-2">
                        {mode === 'Remove Stock' ? 
                        <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant={'destructive'}>Remove <Trash2 /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action will reduce the stock quantity for this product.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction className="hover:bg-blend-lighten" onClick={form.handleSubmit(onSubmit)}>Continue</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                        </AlertDialog>
                        :
                          <Button type='submit'>Confirm <CircleCheckBig /></Button>
                        }
                        
                    <DrawerClose ref={closeButton} asChild>
                        <Button variant="outline">Cancel</Button>
                    </DrawerClose> 
                </DrawerFooter>
            </form>
        </Form>
    )
}

export default ProductForm