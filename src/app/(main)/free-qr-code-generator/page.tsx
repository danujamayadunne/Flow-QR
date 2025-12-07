import { Metadata } from 'next';
import { QRCodeGenerator } from '@/components/qr-code-generator';
import { Navbar } from '@/components/navbar';

export const metadata: Metadata = {
    title: 'Free QR Code Generator | Create Custom QR Codes Online',
    description: 'Generate free QR codes online with custom colors and logo. Create professional QR codes for your business, marketing, or personal use. No signup required.',
    keywords: 'QR code generator, free QR code, custom QR code, QR code with logo, QR code maker, online QR code generator',
    openGraph: {
        title: 'Free QR Code Generator | Create Custom QR Codes Online',
        description: 'Generate free QR codes online with custom colors and logo. Create professional QR codes for your business, marketing, or personal use. No signup required.',
        type: 'website',
        url: 'https://flowqr.com/free-qr-code-generator',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Free QR Code Generator | Create Custom QR Codes Online',
        description: 'Generate free QR codes online with custom colors and logo. Create professional QR codes for your business, marketing, or personal use. No signup required.',
    },
};

export default function FreeQRCodeGenerator() {
    return (
        <main className="min-h-screen bg-gradient-to-b from-background to-accent/20">
            <Navbar />
            <div className="container mx-auto px-4 py-16 pt-[109px]">
                <div className="max-w-4xl mx-auto space-y-9">

                    <div className="text-center space-y-[9px]">
                        <h1 className="text-2xl lg:text-4xl font-semibold tracking-tight">
                            Free QR Code Generator
                        </h1>
                        <p className="text-sm lg:text-lg tracking-tight text-muted-foreground max-w-lg font-medium mx-auto">
                            Create professional QR codes instantly. Customize colors and add your logo. No signup required.
                        </p>
                    </div>
                    
                    <div className="flex justify-center">
                        <QRCodeGenerator />
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-12 pt-9">
                        <div className="space-y-6">
                            <h2 className="text-lg lg:text-2xl font-semibold">Why Use Our Free QR Code Generator?</h2>
                            <ul className="text-sm lg:text-base space-y-4">
                                <li className="flex items-start gap-3">
                                    <span className="text-primary">✓</span>
                                    <span>No signup required - generate QR codes instantly</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-primary">✓</span>
                                    <span>Customize colors to match your brand</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-primary">✓</span>
                                    <span>Add your logo to make QR codes more professional</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-primary">✓</span>
                                    <span>High-quality, scannable QR codes</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-primary">✓</span>
                                    <span>Download in PNG format</span>
                                </li>
                            </ul>
                        </div>

                        <div className="space-y-6">
                            <h2 className="text-lg lg:text-2xl font-semibold">How to Generate a QR Code</h2>
                            <ol className="text-sm lg:text-base space-y-4">
                                <li className="flex items-start gap-3">
                                    <span className="text-primary font-medium">1.</span>
                                    <span>Enter your URL or text in the input field</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-primary font-medium">2.</span>
                                    <span>Customize the QR code color (optional)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-primary font-medium">3.</span>
                                    <span>Add your logo (optional)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-primary font-medium">4.</span>
                                    <span>Click "Generate QR Code"</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-primary font-medium">5.</span>
                                    <span>Download your QR code</span>
                                </li>
                            </ol>
                        </div>
                    </div>

                </div>
            </div>
        </main>
    );
}
