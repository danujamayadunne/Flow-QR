'use client'

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Download, Palette, Link2, Sparkles } from "lucide-react";

export function QRCodeGenerator() {
    const [url, setUrl] = useState("");
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [showDialog, setShowDialog] = useState(false);
    const [qrColor, setQrColor] = useState("#000000");
    const [customLogo, setCustomLogo] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
            setCustomLogo(file);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setCustomLogo(file);
        }
    };

    const handleGenerateQR = async () => {
        if (!url) return;

        setLoading(true);
        try {
            let qrCodeBlob: Blob;

            if (customLogo) {
                const formData = new FormData();
                formData.append('data', url);
                formData.append('size', '400x400');
                formData.append('color', qrColor);
                formData.append('logo', customLogo);

                const response = await fetch('/api/free-qrcode', {
                    method: 'POST',
                    body: formData
                });

                if (!response.ok) throw new Error('Failed to generate QR code');

                qrCodeBlob = await response.blob();
            } else {
                const response = await fetch(`/api/free-qrcode?data=${encodeURIComponent(url)}&size=400x400&color=${encodeURIComponent(qrColor)}`);
                if (!response.ok) throw new Error('Failed to generate QR code');
                qrCodeBlob = await response.blob();
            }

            const qrCodeUrl = URL.createObjectURL(qrCodeBlob);
            setQrCode(qrCodeUrl);
            setShowDialog(true);
        } catch (error) {
            console.error('Error generating QR code:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        if (!qrCode) return;

        try {
            const response = await fetch(qrCode);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'qr-code.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading QR code:', error);
        }
    };

    return (
        <>
            <Card className="rounded-3xl p-9 max-w-2xl w-full bg-card">

                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Link2 className="w-5 h-5 text-muted-foreground" />
                        <Label htmlFor="url-input" className="text-sm font-medium">
                            Enter URL
                        </Label>
                    </div>
                    <div className="flex flex-col lg:flex-row items-center gap-3">
                        <Input
                            id="url-input"
                            type="text"
                            placeholder="https://example.com"
                            className="p-4 rounded-xl text-base"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                        />
                        <Button
                            onClick={handleGenerateQR}
                            disabled={loading}
                            className="rounded-xl px-6 font-medium w-full lg:w-auto"
                        >
                            {loading ? "Generating..." : <div className="flex items-center gap-2"><Sparkles className="w-5 h-5" /><span>Generate</span></div>}
                        </Button>
                    </div>
                </div>

                <div className="mt-2 space-y-4">
                    <div className="flex items-center gap-2">
                        <Palette className="w-5 h-5 text-muted-foreground" />
                        <Label className="text-sm font-medium">
                            Customize Your QR Code
                        </Label>
                    </div>

                    <div className="flex items-center gap-9 pt-2">

                        <div className="flex flex-col items-center gap-[9px]">
                            <Input
                                id="qr-color"
                                type="color"
                                value={qrColor}
                                onChange={(e) => setQrColor(e.target.value)}
                                className="w-[50px] h-[50px] p-1 rounded-lg cursor-pointer"
                            />
                            <Label htmlFor="qr-color" className="text-sm text-muted-foreground">
                                Color
                            </Label>
                        </div>

                        <div className="flex flex-col items-center gap-[9px]">
                            <input
                                type="file"
                                id="logo-upload"
                                accept="image/*"
                                onChange={handleFileSelect}
                                className="hidden"
                            />
                            <div
                                onClick={() => document.getElementById('logo-upload')?.click()}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`w-[50px] h-[50px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors ${isDragging ? 'border-primary bg-primary/10' : 'border-muted-foreground/25 hover:border-primary'
                                    }`}
                            >
                                {customLogo ? (
                                    <Image
                                        src={URL.createObjectURL(customLogo)}
                                        alt="Custom Logo"
                                        width={90}
                                        height={90}
                                        className="object-contain p-2"
                                    />
                                ) : (
                                    <div className="text-center space-y-2">
                                        <div className="text-xs text-muted-foreground">
                                            <p>Logo</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <Label htmlFor="logo-upload" className="text-sm text-muted-foreground">
                                Add Your Logo
                            </Label>
                        </div>

                    </div>
                </div>
            </Card>

            <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogContent className="rounded-xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold text-center">
                            Your QR Code is Ready!
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col items-center gap-6 py-4">
                        {qrCode && (
                            <Image
                                src={qrCode}
                                alt="Generated QR Code"
                                width={150}
                                height={150}
                                className="rounded-lg"
                            />
                        )}
                        <DialogFooter className="sm:justify-center w-full">
                            <Button
                                onClick={handleDownload}
                                className="gap-2 px-6 font-medium cursor-pointer"
                            >
                                <Download className="w-5 h-5" />
                                Download QR Code
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
} 