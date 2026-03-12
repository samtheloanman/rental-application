import { NextResponse } from 'next/server';
import { getApplicationById } from '@/lib/storage';
import { generateApplicationPDF } from '@/lib/pdf-generator';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Application ID required' }, { status: 400 });
        }

        const application = getApplicationById(id);
        if (!application) {
            return NextResponse.json({ error: 'Application not found' }, { status: 404 });
        }

        const pdfBuffer = await generateApplicationPDF(application.data);

        const applicantName = `${application.data.firstName}_${application.data.lastName}`.replace(/\s+/g, '_');
        const filename = `Rental_Application_${applicantName}.pdf`;

        return new Response(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        });
    } catch (error) {
        console.error('PDF generation error:', error);
        return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
    }
}
