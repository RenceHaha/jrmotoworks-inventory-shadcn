import React from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type percentageProps = {
  base: number;
  value: number;
}

type componentProps = {
    label: string;
    nop: number; //no. of products
    value: number;
    className?: string;
}

const CustomProgress = ({nop, value, className, label} : componentProps) => {

    const getPercentage = ({ base, value }: percentageProps) => {
        if (!base) return 0; // prevent division by zero
        return Math.round((value / base) * 100);
    };

    return (
        // <div className={`h-full rounded-xl ${className}`}
        //         style={{
        //             width: `${getPercentage({base: nop, value: value})}%`
        //         }}/>
        <Tooltip>
        <TooltipTrigger className={`h-full rounded-xl ${className}`}
        style={{
                    width: `${getPercentage({base: nop, value: value})}%`
                }} />
        <TooltipContent>
            <p>{label} : {value}</p>
        </TooltipContent>
        </Tooltip>
    )
}

export default CustomProgress