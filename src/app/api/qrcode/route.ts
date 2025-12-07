import { NextResponse, NextRequest } from 'next/server';
import QRCode, { QRCodeErrorCorrectionLevel } from 'qrcode';
import sharp from 'sharp';
import path from 'path';
import crypto from 'crypto';

const DEFAULT_OPTIONS = {
    errorCorrectionLevel: 'H' as QRCodeErrorCorrectionLevel,
    margin: 2,
    color: {
        dark: '#000000',
        light: '#FFFFFF00'
    }
};

interface QRCodeParams {
    data?: string;
    size?: string;
    color?: string;
    logo?: string;
}

function validateParams(params: QRCodeParams) {
    const { data, size, color, logo } = params;

    if (!data) {
        throw new Error('Data parameter is required');
    }

    if (!size || !/^\d+x\d+$/.test(size)) {
        throw new Error('Size must be in format WIDTHxHEIGHT (e.g., 200x200)');
    }

    const [width, height] = size.split('x').map(Number);
    if (width < 100 || width > 1000 || height < 100 || height > 1000) {
        throw new Error('Size must be between 100x100 and 1000x1000');
    }

    return {
        data,
        width,
        height,
        color: color || DEFAULT_OPTIONS.color.dark,
        logo: logo || null
    };
}

function generateETag(buffer: Buffer) {
    return crypto.createHash('md5').update(buffer).digest('hex');
}

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const data = formData.get('data') as string;
        const size = formData.get('size') as string;
        const color = formData.get('color') as string;
        const logoFile = formData.get('logo') as File | null;

        const validatedParams = validateParams({ data, size, color });

        const qrCodeOptions = {
            ...DEFAULT_OPTIONS,
            color: {
                dark: validatedParams.color,
                light: DEFAULT_OPTIONS.color.light
            },
            width: validatedParams.width,
            quality: 1,
            margin: 2
        };

        const qrCodeBuffer = await QRCode.toBuffer(validatedParams.data, qrCodeOptions);

        let finalBuffer = qrCodeBuffer;
        if (logoFile) {
            try {
                const logoBuffer = Buffer.from(await logoFile.arrayBuffer());
                const logoSize = Math.floor(validatedParams.width * 0.25);

                const logo = await sharp(logoBuffer)
                    .resize(logoSize, logoSize, {
                        fit: 'contain',
                        background: { r: 0, g: 0, b: 0, alpha: 0 }
                    })
                    .png({ quality: 100 })
                    .toBuffer();

                const centerX = Math.floor((validatedParams.width - logoSize) / 2);
                const centerY = Math.floor((validatedParams.height - logoSize) / 2);

                finalBuffer = await sharp(qrCodeBuffer)
                    .png({ quality: 100 })
                    .composite([
                        {
                            input: logo,
                            top: centerY,
                            left: centerX,
                            blend: 'over'
                        }
                    ])
                    .png({ quality: 100 })
                    .toBuffer();
            } catch (error) {
                console.error('Error processing logo:', error);
            }
        }

        const etag = generateETag(finalBuffer);

        return new NextResponse(finalBuffer, {
            headers: {
                'Content-Type': 'image/png',
                'Cache-Control': 'public, max-age=31536000, immutable',
                'ETag': etag,
                'Vary': 'Accept-Encoding'
            }
        });

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to generate QR code';
        return NextResponse.json(
            { error: errorMessage },
            { status: 400 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const params = Object.fromEntries(searchParams.entries());

        const validatedParams = validateParams(params);

        const qrCodeOptions = {
            ...DEFAULT_OPTIONS,
            color: {
                dark: validatedParams.color,
                light: DEFAULT_OPTIONS.color.light
            },
            width: validatedParams.width
        };

        const qrCodeBuffer = await QRCode.toBuffer(validatedParams.data, qrCodeOptions);

        const etag = generateETag(qrCodeBuffer);

        const ifNoneMatch = req.headers.get('if-none-match');
        if (ifNoneMatch === etag) {
            return new NextResponse(null, { status: 304 });
        }

        return new NextResponse(qrCodeBuffer, {
            headers: {
                'Content-Type': 'image/png',
                'Cache-Control': 'public, max-age=31536000, immutable',
                'ETag': etag,
                'Vary': 'Accept-Encoding'
            }
        });

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to generate QR code';
        return NextResponse.json(
            { error: errorMessage },
            { status: 400 }
        );
    }
}