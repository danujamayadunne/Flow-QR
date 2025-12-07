'use client'

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, } from "@/components/ui/card"
import { v4 as uuidv4 } from 'uuid';
import Image from "next/image";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Download, QrCode } from "lucide-react";

export default function Dashboard() {
    const [url, setUrl] = useState("");
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [showDialog, setShowDialog] = useState(false);
    const [qrColor, setQrColor] = useState("#000000");
    const [customLogo, setCustomLogo] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        loadQRCodes();
    }, []);

    const loadQRCodes = async () => {
        const codes = await fetchPreviousQRCodes();
    };

    const fetchPreviousQRCodes = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return [];

            const { data, error } = await supabase
                .from('qr-code')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error fetching previous QR codes:', error);
            return [];
        }
    };

    const generateRandomUrl = () => {
        const randomId = uuidv4().slice(0, 8);
        return `http://localhost:3000/${randomId}`;
    };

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
            const staticUrl = generateRandomUrl();
            let qrCodeBlob: Blob;

            if (customLogo) {
                // Use POST request for QR code with logo
                const formData = new FormData();
                formData.append('data', staticUrl);
                formData.append('size', '400x400');
                formData.append('color', qrColor);
                formData.append('logo', customLogo);

                const response = await fetch('/api/qrcode', {
                    method: 'POST',
                    body: formData
                });

                if (!response.ok) throw new Error('Failed to generate QR code');

                qrCodeBlob = await response.blob();
            } else {
                // Use GET request for QR code without logo
                const response = await fetch(`/api/qrcode?data=${encodeURIComponent(staticUrl)}&size=400x400&color=${encodeURIComponent(qrColor)}`);
                if (!response.ok) throw new Error('Failed to generate QR code');
                qrCodeBlob = await response.blob();
            }

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                throw new Error("User not authenticated");
            }

            // Upload QR code to Supabase storage
            const fileName = `${user.id}/${uuidv4()}.png`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('qrcodes')
                .upload(fileName, qrCodeBlob, {
                    contentType: 'image/png',
                    upsert: true
                });

            if (uploadError) throw uploadError;

            // Get the public URL for the uploaded QR code
            const { data: { publicUrl } } = supabase.storage
                .from('qrcodes')
                .getPublicUrl(fileName);

            const { error } = await supabase
                .from('qr-code')
                .insert({
                    user_id: user.id,
                    qr_url: staticUrl,
                    qr_value: url,
                    qr_image_url: publicUrl
                });

            if (error) throw error;

            setQrCode(publicUrl);
            setShowDialog(true);
            await loadQRCodes();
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
        <div className="flex justify-center items-center h-[calc(100vh-150px)]">
            <Card className="shadow-none rounded-3xl p-9 max-w-2xl w-full bg-accent">
                <CardHeader className="hidden">
                    <CardTitle>Generate QR Code</CardTitle>
                </CardHeader>
                <p className="text-lg font-bold flex items-center gap-2"><QrCode /> Create a QR Code</p>
                <div className="flex items-center gap-2">
                    <Input
                        type="text"
                        placeholder="Enter your URL"
                        className="p-[19px] rounded-xl"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                    />
                    <Button
                        onClick={handleGenerateQR}
                        disabled={loading}
                        className="rounded-xl"
                    >
                        {loading ? "Generating..." : "Generate"}
                    </Button>
                </div>

                <div className="mt-4">
                    <p className="text-xs text-gray-500 uppercase font-medium">Branding</p>
                    <div className="flex gap-9 pt-4 items-center">
                        <div className="flex flex-col items-center gap-[9px]">
                            <Input
                                id="qr-color"
                                type="color"
                                value={qrColor}
                                onChange={(e) => setQrColor(e.target.value)}
                                className="w-20 h-10 p-1"
                            />
                        </div>
                        <div className="flex flex-col items-center gap-2">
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
                                className={`w-[59px] h-[59px] border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer transition-colors ${isDragging ? 'border-primary bg-primary/10' : 'border-gray-300 hover:border-primary'
                                    }`}
                            >
                                {customLogo ? (
                                    <Image
                                        src={URL.createObjectURL(customLogo)}
                                        alt="Custom Logo"
                                        width={90}
                                        height={90}
                                        className="object-contain"
                                    />
                                ) : (
                                    <div className="text-center text-xs text-gray-500">
                                        <p>Logo</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogContent className="rounded-xl">
                    <DialogHeader>
                        <DialogTitle className="text-center">Your QR Code is Ready!</DialogTitle>
                    </DialogHeader>
                    {qrCode && (
                        <div className="flex flex-col items-center gap-4">
                            <Image
                                src={qrCode}
                                alt="Generated QR Code"
                                width={150}
                                height={150}
                                className="mx-auto"
                            />
                            <DialogFooter>
                                <Button onClick={handleDownload} className="rounded-lg cursor-pointer">
                                    <Download className="w-4 h-4" /> Download QR Code
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

        </div>
    );
}