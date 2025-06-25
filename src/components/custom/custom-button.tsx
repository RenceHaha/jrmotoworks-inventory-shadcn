'use client'
import * as React from "react"
import { Button } from "../ui/button"
import { useRouter } from "next/navigation"

type CustomButtonProps = React.ComponentProps<typeof Button> & {
  className?: string
  href?: string
}


function CustomButton({ className, href, ...props }: CustomButtonProps) {
    const router = useRouter()

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        router.push(`${href}`)
    }

    if(href){
        return(
            <Button className={className} onClick={handleClick} size="sm" {...props}/>
        )
    }

    return (
        <Button className={className} size="sm" {...props}/>
    )
}

export { CustomButton }
