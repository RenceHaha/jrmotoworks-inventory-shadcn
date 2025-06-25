import React from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import {CustomButton }from '@/components/custom/custom-button'
import {  FilePlus2, FileSpreadsheet, CirclePlus } from 'lucide-react'
import { columns, Product } from "./columns"
import { DataTable } from "@/app/(inventory)/warehouse/data-table"

async function getData(): Promise<Product[]> {
  // Fetch data from your API here.
  return [
    {
        id: 1,
        product: "Air filter 17210-K35-T00",
        model: "Click 125i v1, v2, v3",
        type: "Air Cleaner",
        brand: "Honda",
        supplier: "Boystoys",
        value: 1416,
        unit: 20,
        selling: 24,
        stock: 59,
    },
    {
        id: 2,
        product: "Oil Filter 15410-KYJ-901",
        model: "PCX 150",
        type: "Oil Filter",
        brand: "Honda",
        supplier: "MotoParts",
        value: 220,
        unit: 50,
        selling: 350,
        stock: 100,
    },
    {
        id: 3,
        product: "Spark Plug CPR7EA-9",
        model: "Various",
        type: "Ignition",
        brand: "NGK",
        supplier: "SparkWorld",
        value: 150,
        unit: 100,
        selling: 200,
        stock: 200,
    },
    {
        id: 4,
        product: "Brake Pad FA226",
        model: "NMAX, Aerox",
        type: "Brake Pad",
        brand: "EBC",
        supplier: "Brakeline",
        value: 500,
        unit: 30,
        selling: 750,
        stock: 60,
    },
    {
        id: 5,
        product: "Drive Belt 23100-KZL-931",
        model: "Beat, Scoopy",
        type: "Drive Belt",
        brand: "Honda",
        supplier: "Boystoys",
        value: 900,
        unit: 25,
        selling: 1200,
        stock: 45,
    },
    {
        id: 6,
        product: "Battery YTX7A-BS",
        model: "Various",
        type: "Battery",
        brand: "Motolite",
        supplier: "BatteryHub",
        value: 980,
        unit: 15,
        selling: 1400,
        stock: 30,
    },
    {
        id: 7,
        product: "Air filter 17210-K25-901",
        model: "PCX 160",
        type: "Air Cleaner",
        brand: "Honda",
        supplier: "MotoZone",
        value: 1580,
        unit: 18,
        selling: 2100,
        stock: 28,
    },
    {
        id: 8,
        product: "Oil Seal Kit",
        model: "Sniper 150",
        type: "Seal",
        brand: "Yamaha",
        supplier: "YamParts",
        value: 400,
        unit: 20,
        selling: 600,
        stock: 50,
    },
    {
        id: 9,
        product: "Clutch Spring Set",
        model: "Raider 150",
        type: "Clutch",
        brand: "Suzuki",
        supplier: "ZukiSupplies",
        value: 260,
        unit: 10,
        selling: 400,
        stock: 20,
    },
    {
        id: 10,
        product: "Brake Lever Assembly",
        model: "Mio Sporty",
        type: "Brake",
        brand: "Yamaha",
        supplier: "MotoGears",
        value: 180,
        unit: 35,
        selling: 280,
        stock: 70,
    },
    {
        id: 11,
        product: "Fuel Filter",
        model: "Sniper 155",
        type: "Fuel System",
        brand: "Yamaha",
        supplier: "YamParts",
        value: 300,
        unit: 40,
        selling: 450,
        stock: 80,
    },
    {
        id: 12,
        product: "Timing Chain",
        model: "Raider R150 Fi",
        type: "Engine",
        brand: "Suzuki",
        supplier: "ZukiSupplies",
        value: 700,
        unit: 12,
        selling: 950,
        stock: 22,
    },
    {
        id: 13,
        product: "Air filter 17210-KZR-601",
        model: "ADV 150",
        type: "Air Cleaner",
        brand: "Honda",
        supplier: "Boystoys",
        value: 1650,
        unit: 10,
        selling: 2200,
        stock: 18,
    },
    {
        id: 14,
        product: "Rear Shock Absorber",
        model: "Click 150i",
        type: "Suspension",
        brand: "YSS",
        supplier: "SuspensionPro",
        value: 2200,
        unit: 5,
        selling: 3200,
        stock: 10,
    },
    {
        id: 15,
        product: "Throttle Cable",
        model: "Raider J115",
        type: "Cable",
        brand: "Suzuki",
        supplier: "ZukiSupplies",
        value: 150,
        unit: 20,
        selling: 250,
        stock: 35,
    },
    {
        id: 16,
        product: "LED Headlight Bulb",
        model: "Universal",
        type: "Lighting",
        brand: "Osram",
        supplier: "BrightLights",
        value: 320,
        unit: 25,
        selling: 550,
        stock: 40,
    },
    {
        id: 17,
        product: "Chain & Sprocket Kit",
        model: "XRM 125",
        type: "Transmission",
        brand: "RK",
        supplier: "DriveParts",
        value: 1300,
        unit: 10,
        selling: 1800,
        stock: 18,
    },
    {
        id: 18,
        product: "Radiator Coolant",
        model: "Various",
        type: "Cooling",
        brand: "Prestone",
        supplier: "CoolerPro",
        value: 180,
        unit: 40,
        selling: 300,
        stock: 65,
    },
    {
        id: 19,
        product: "Brake Fluid DOT4",
        model: "Universal",
        type: "Brake",
        brand: "Motul",
        supplier: "Brakeline",
        value: 100,
        unit: 50,
        selling: 180,
        stock: 90,
    },
    {
        id: 20,
        product: "Handle Grip Set",
        model: "Universal",
        type: "Accessory",
        brand: "ProTaper",
        supplier: "MotoStyle",
        value: 250,
        unit: 30,
        selling: 400,
        stock: 55,
    }
];

}


const WarehousePage = async () => {
    const data = await getData()
    // await new Promise(resolve => {
    //     setTimeout(() => {
    //     resolve('intentional delay');
    //     }, 5000);
    // })

    // const brands = [
    //     {
    //         value: 'boystoys',
    //         label: 'Boystoys'
    //     },
    //     {
    //         value: 'honda',
    //         label: 'Honda'
    //     }
    // ]

    return (
        <>
            <div className='flex gap-4 items-center justify-between w-full max-w-screen'>
                <PageTitle>Products</PageTitle>
                <div className='flex flex-wrap gap-2'>
                    <CustomButton className='text-xs' variant='outline'>
                        <FilePlus2 />
                        Import
                    </CustomButton>
                    <CustomButton className='text-xs' variant='outline'>
                        <FileSpreadsheet />
                        Export
                    </CustomButton>
                    <CustomButton className='text-xs' href='/warehouse/new-product'>
                        <CirclePlus />
                        New Product
                    </CustomButton>
                </div>
            </div>
            <div className="container w-full">
                <DataTable columns={columns} data={data} />
            </div>
        </>
    )
}

export default WarehousePage