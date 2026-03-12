import { NextResponse } from 'next/server';
import { getLinkByToken } from '@/lib/storage';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const token = searchParams.get('token');

        if (!token) {
            return NextResponse.json({ error: 'Token required' }, { status: 400 });
        }

        const link = getLinkByToken(token);
        if (!link) {
            return NextResponse.json({ error: 'Invalid link' }, { status: 404 });
        }

        return NextResponse.json({
            token: link.token,
            propertyAddress: link.propertyAddress,
            status: link.status,
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to verify link' }, { status: 500 });
    }
}
