"use client"

import React, { useState, useRef } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { FilePlus2, Upload, Loader2, FileSpreadsheet, CheckCircle2, AlertCircle } from "lucide-react"

interface ImportDialogProps {
    onSuccess: () => void
    children?: React.ReactNode
}

interface ImportSummary {
    productsCreated: number
    variantsCreated: number
    totalProductsProcessed: number
    category: string
    sheetName: string
    errors?: string[]
}

export function ImportDialog({ onSuccess, children }: ImportDialogProps) {
    const [open, setOpen] = useState(false)
    const [file, setFile] = useState<File | null>(null)
    const [sheetNames, setSheetNames] = useState<string[]>([])
    const [selectedSheet, setSelectedSheet] = useState<string>("")
    const [isLoading, setIsLoading] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [summary, setSummary] = useState<ImportSummary | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0]
        if (!selectedFile) return

        // Validate file type
        const validTypes = [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-excel'
        ]
        if (!validTypes.includes(selectedFile.type) &&
            !selectedFile.name.endsWith('.xlsx') &&
            !selectedFile.name.endsWith('.xls')) {
            toast.error("Please select a valid Excel file (.xlsx or .xls)")
            return
        }

        setFile(selectedFile)
        setIsLoading(true)
        setSummary(null)

        try {
            // Read the file to get sheet names using xlsx library on client side
            const XLSX = await import('xlsx')
            const buffer = await selectedFile.arrayBuffer()
            const workbook = XLSX.read(buffer, { type: 'array' })
            setSheetNames(workbook.SheetNames)

            // Auto-select first sheet that matches PARTS or OILS
            const partsSheet = workbook.SheetNames.find(s =>
                s.toLowerCase().includes('parts') || s.toLowerCase().includes('oil')
            )
            setSelectedSheet(partsSheet || workbook.SheetNames[0] || "")
        } catch (error) {
            console.error("Error reading file:", error)
            toast.error("Failed to read the Excel file")
            setFile(null)
        } finally {
            setIsLoading(false)
        }
    }

    const handleImport = async () => {
        if (!file || !selectedSheet) {
            toast.error("Please select a file and sheet")
            return
        }

        setIsUploading(true)
        setSummary(null)

        try {
            const formData = new FormData()
            formData.append('file', file)
            formData.append('sheetName', selectedSheet)

            const response = await fetch('/api/products/import', {
                method: 'POST',
                body: formData,
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || data.message || 'Import failed')
            }

            setSummary(data.summary)
            toast.success(`Import completed! ${data.summary.productsCreated} products, ${data.summary.variantsCreated} variants created.`)
            onSuccess()
        } catch (error) {
            console.error("Import error:", error)
            toast.error(error instanceof Error ? error.message : "Import failed")
        } finally {
            setIsUploading(false)
        }
    }

    const handleClose = () => {
        setOpen(false)
        setFile(null)
        setSheetNames([])
        setSelectedSheet("")
        setSummary(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) handleClose()
            else setOpen(true)
        }}>
            <DialogTrigger asChild>
                {children || (
                    <Button variant="outline" size="sm" className="text-xs">
                        <FilePlus2 className="h-4 w-4 mr-1" />
                        Import
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileSpreadsheet className="h-5 w-5" />
                        Import Products from Excel
                    </DialogTitle>
                    <DialogDescription>
                        Upload an Excel file to import products. The file should have columns for Product, Selling Price, Unit Price, Brand, Supplier, etc.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {/* File Input */}
                    <div className="grid gap-2">
                        <Label htmlFor="file">Excel File</Label>
                        <Input
                            id="file"
                            ref={fileInputRef}
                            type="file"
                            accept=".xlsx,.xls"
                            onChange={handleFileChange}
                            disabled={isLoading || isUploading}
                            className="cursor-pointer"
                        />
                        {file && (
                            <p className="text-sm text-muted-foreground">
                                Selected: {file.name}
                            </p>
                        )}
                    </div>

                    {/* Loading indicator for file parsing */}
                    {isLoading && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Reading file...
                        </div>
                    )}

                    {/* Sheet Selection */}
                    {sheetNames.length > 0 && (
                        <div className="grid gap-2">
                            <Label htmlFor="sheet">Select Sheet</Label>
                            <Select
                                value={selectedSheet}
                                onValueChange={setSelectedSheet}
                                disabled={isUploading}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a sheet" />
                                </SelectTrigger>
                                <SelectContent>
                                    {sheetNames.map((name) => (
                                        <SelectItem key={name} value={name}>
                                            {name}
                                            {name.toLowerCase().includes('parts') && ' (Parts)'}
                                            {name.toLowerCase().includes('oil') && ' (Oils)'}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">
                                Category will be determined by sheet name (PARTS → Parts, OILS → Oils)
                            </p>
                        </div>
                    )}

                    {/* Upload Progress */}
                    {isUploading && (
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Importing products...
                            </div>
                            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full bg-primary animate-pulse" style={{ width: '100%' }} />
                            </div>
                        </div>
                    )}

                    {/* Import Summary */}
                    {summary && (
                        <div className="rounded-lg border p-4 space-y-2">
                            <div className="flex items-center gap-2 text-green-600">
                                <CheckCircle2 className="h-5 w-5" />
                                <span className="font-medium">Import Complete</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>Products Created:</div>
                                <div className="font-medium">{summary.productsCreated}</div>
                                <div>Variants Created:</div>
                                <div className="font-medium">{summary.variantsCreated}</div>
                                <div>Total Processed:</div>
                                <div className="font-medium">{summary.totalProductsProcessed}</div>
                                <div>Category:</div>
                                <div className="font-medium">{summary.category}</div>
                            </div>
                            {summary.errors && summary.errors.length > 0 && (
                                <div className="mt-2 space-y-1">
                                    <div className="flex items-center gap-1 text-amber-600 text-sm">
                                        <AlertCircle className="h-4 w-4" />
                                        <span>Some rows had errors:</span>
                                    </div>
                                    <ul className="text-xs text-muted-foreground max-h-20 overflow-y-auto">
                                        {summary.errors.slice(0, 5).map((err, i) => (
                                            <li key={i}>• {err}</li>
                                        ))}
                                        {summary.errors.length > 5 && (
                                            <li>...and {summary.errors.length - 5} more</li>
                                        )}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isUploading}>
                        {summary ? 'Close' : 'Cancel'}
                    </Button>
                    {!summary && (
                        <Button
                            onClick={handleImport}
                            disabled={!file || !selectedSheet || isLoading || isUploading}
                        >
                            {isUploading ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Importing...
                                </>
                            ) : (
                                <>
                                    <Upload className="h-4 w-4 mr-2" />
                                    Import
                                </>
                            )}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
