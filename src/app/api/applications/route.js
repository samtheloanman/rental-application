import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { createApplication, getApplications, getApplicationById } from '@/lib/storage';
import { getLinkByToken, updateLink } from '@/lib/storage';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (id) {
            const app = getApplicationById(id);
            if (!app) {
                return NextResponse.json({ error: 'Application not found' }, { status: 404 });
            }
            return NextResponse.json(app);
        }

        const apps = getApplications();
        return NextResponse.json(apps);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { token, data } = body;

        // Verify token is valid
        const link = getLinkByToken(token);
        if (!link) {
            return NextResponse.json({ error: 'Invalid application link' }, { status: 400 });
        }
        if (link.status === 'submitted') {
            return NextResponse.json({ error: 'This application has already been submitted' }, { status: 400 });
        }

        const application = {
            id: uuidv4(),
            token,
            propertyAddress: link.propertyAddress,
            data,
            status: 'submitted',
            submittedAt: new Date().toISOString(),
        };

        createApplication(application);

        // Update link status
        updateLink(token, {
            status: 'submitted',
            applicationId: application.id,
            submittedAt: application.submittedAt,
        });

        return NextResponse.json(application, { status: 201 });
    } catch (error) {
        console.error('Error creating application:', error);
        return NextResponse.json({ error: 'Failed to submit application' }, { status: 500 });
    }
}
