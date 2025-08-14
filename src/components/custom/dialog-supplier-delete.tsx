'use client'
import { useSearchParams, useRouter } from "next/navigation"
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
import React from "react"

type props = {
    children?: React.ReactNode
    apiUrl: string
    currentPath: string
    searchParam: string
}

export function DialogWarning({children, apiUrl, currentPath, searchParam} : props) {

    const searchParams = useSearchParams()
    const router = useRouter()

    return (
        <AlertDialog>
        <AlertDialogTrigger asChild>
            {children}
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
            <AlertDialogCancel onClick={() => {router.replace(currentPath)}}>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                    onClick={() => {
                        async function deleteData(){
                            const id = searchParams.get(searchParam)
                            const res = await fetch(apiUrl,{
                                method: 'POST',
                                headers: {
                                    'Content-Type' : 'application/json'
                                },
                                body: JSON.stringify({id : id})
                            })
                            const data = await res.json()
                            console.log(data.message)
                        }
                        deleteData()
                        router.replace(currentPath)
                    }}>Continue
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
        </AlertDialog>
    )
}
