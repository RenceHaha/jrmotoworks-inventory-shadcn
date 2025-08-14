'use client'
import { useSearchParams } from "next/navigation"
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
    currentPath: string,
    onSuccess?: () => void
}

export function DialogWarning({children, apiUrl, currentPath, onSuccess} : props) {

    const searchParams = useSearchParams()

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
                records of the product.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {window.history.replaceState(null, "", currentPath)}}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                    onClick={async () => {
                        async function deleteData(){
                            const id = searchParams.get("id")
                            const res = await fetch(apiUrl,{
                                method: 'POST',
                                headers: {
                                    'Content-Type' : 'application/json'
                                },
                                body: JSON.stringify({
                                    id : id,
                                })
                            })
                            const data = await res.json()
                            console.log(data.message)
                        }
                        await deleteData()
                        window.history.replaceState(null, "", currentPath)
                        if(onSuccess){
                            onSuccess()
                        }
                    }}>Continue
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
        </AlertDialog>
    )
}
