import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getLinks, createLink, getLinkByToken } from '@/lib/storage';

export async function GET() {
    try {
        const links = getLinks();
        return NextResponse.json(links);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch links' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { propertyAddress, notes } = body;

        const link = {
            token: uuidv4(),
            propertyAddress: propertyAddress || '',
            notes: notes || '',
            status: 'pending',
            createdAt: new Date().toISOString(),
            applicationId: null,
        };

        createLink(link);

        return NextResponse.json(link, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create link' }, { status: 500 });
    }
}
