import { generate } from '@pdfme/generator';
import { text, line, rectangle } from '@pdfme/schemas';

const FONT_SIZE_TITLE = 16;
const FONT_SIZE_SECTION = 12;
const FONT_SIZE_LABEL = 8;
const FONT_SIZE_VALUE = 10;
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 15;
const CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN;

function createTextField(x, y, width, height, name) {
    return {
        name,
        type: 'text',
        position: { x, y },
        width,
        height,
        fontSize: FONT_SIZE_VALUE,
        fontColor: '#1a1a2e',
    };
}

function buildTemplate(data) {
    const schemas = [];
    const inputs = [{}];
    let currentSchema = [];

    function addText(name, x, y, width, height, fontSize, fontColor, alignment, fontName) {
        currentSchema.push({
            name,
            type: 'text',
            position: { x, y },
            width,
            height,
            fontSize: fontSize || FONT_SIZE_VALUE,
            fontColor: fontColor || '#1a1a2e',
            alignment: alignment || 'left',
            fontName: fontName || undefined,
        });
    }

    function addValue(name, value, x, y, width, height, fontSize) {
        addText(name, x, y, width || CONTENT_WIDTH, height || 6, fontSize);
        inputs[0][name] = value || '';
    }

    function addLabel(text, x, y, width) {
        const labelName = `label_${y}_${x}`;
        addText(labelName, x, y, width || CONTENT_WIDTH, 5, FONT_SIZE_LABEL, '#64748b');
        inputs[0][labelName] = text;
    }

    function addSectionHeader(title, y) {
        const headerName = `section_${title.replace(/\s/g, '_')}`;
        addText(headerName, MARGIN, y, CONTENT_WIDTH, 8, FONT_SIZE_SECTION, '#0f766e');
        inputs[0][headerName] = title.toUpperCase();
    }

    // ===== PAGE 1 =====
    // Title
    addText('title', MARGIN, 10, CONTENT_WIDTH, 10, FONT_SIZE_TITLE, '#0f172a', 'center');
    inputs[0]['title'] = 'RESIDENTIAL RENTAL APPLICATION';

    addText('subtitle', MARGIN, 20, CONTENT_WIDTH, 6, FONT_SIZE_LABEL, '#64748b', 'center');
    inputs[0]['subtitle'] = 'This is not a lease or a rental agreement. It is an application to rent.';

    // Property Information
    addSectionHeader('Property Information', 32);

    addLabel('Property Address', MARGIN, 40, 90);
    addValue('prop_address', data.propertyAddress, MARGIN, 45, 90);

    addLabel('Desired Move-In', MARGIN + 95, 40, 40);
    addValue('prop_movein', data.desiredMoveIn, MARGIN + 95, 45, 40);

    addLabel('Lease Term', MARGIN + 140, 40, 35);
    addValue('prop_lease', data.leaseTerm, MARGIN + 140, 45, 35);

    // Applicant Information
    let appY = 56;

    addSectionHeader('Applicant Information', appY);

    addLabel('Applicant Type', MARGIN, appY + 8, 55);
    addValue('app_type', data.entityType || 'Individual', MARGIN, appY + 13, 55);

    // Entity details for non-Individual types
    const isEntity = data.entityType && data.entityType !== 'Individual';
    if (isEntity) {
        addLabel(`${data.entityType} Name`, MARGIN + 58, appY + 8, 60);
        addValue('ent_name', data.entityName, MARGIN + 58, appY + 13, 60);

        addLabel('EIN / TIN', MARGIN + 122, appY + 8, 58);
        addValue('ent_ein', data.entityEIN, MARGIN + 122, appY + 13, 58);

        const isCorporateEntity = data.entityType === 'Corporation' || data.entityType === 'Trust';
        if (isCorporateEntity) {
            addLabel('State of Registry', MARGIN, appY + 22, 55);
            addValue('ent_state', data.entityStateOfRegistry, MARGIN, appY + 27, 55);

            addLabel('Date of Registry', MARGIN + 58, appY + 22, 55);
            addValue('ent_date', data.entityDateOfRegistry, MARGIN + 58, appY + 27, 55);

            const entAddr = [data.entityAddress, data.entityCity, data.entityState, data.entityZip].filter(Boolean).join(', ');
            addLabel(`${data.entityType} Address`, MARGIN + 118, appY + 22, 62);
            addValue('ent_addr', entAddr, MARGIN + 118, appY + 27, 62);

            appY += 22;
        }

        appY += 8; // offset for entity fields
    }

    // Contact person label for entities
    if (isEntity) {
        addLabel('CONTACT PERSON / AUTHORIZED REPRESENTATIVE', MARGIN, appY + 22, CONTENT_WIDTH);
        appY += 8;
    }

    const pY = appY + 22; // personal info start Y

    addLabel('First Name', MARGIN, pY, 55);
    addValue('app_first', data.firstName, MARGIN, pY + 5, 55);

    addLabel('Middle Name', MARGIN + 58, pY, 35);
    addValue('app_middle', data.middleName, MARGIN + 58, pY + 5, 35);

    addLabel('Last Name', MARGIN + 96, pY, 55);
    addValue('app_last', data.lastName, MARGIN + 96, pY + 5, 55);

    addLabel('Date of Birth', MARGIN + 154, pY, 26);
    addValue('app_dob', data.dateOfBirth, MARGIN + 154, pY + 5, 26);

    addLabel('Social Security Number', MARGIN, pY + 14, 55);
    addValue('app_ssn', data.ssn ? '***-**-' + data.ssn.slice(-4) : '', MARGIN, pY + 19, 55);

    addLabel("Driver's License #", MARGIN + 58, pY + 14, 50);
    addValue('app_dl', data.driversLicense, MARGIN + 58, pY + 19, 50);

    addLabel('DL State', MARGIN + 112, pY + 14, 20);
    addValue('app_dlstate', data.dlState, MARGIN + 112, pY + 19, 20);

    addLabel('Phone', MARGIN + 135, pY + 14, 45);
    addValue('app_phone', data.phone, MARGIN + 135, pY + 19, 45);

    addLabel('Email', MARGIN, pY + 28, 90);
    addValue('app_email', data.email, MARGIN, pY + 33, 90);

    addLabel('Current Address', MARGIN, pY + 42, CONTENT_WIDTH);
    addValue('app_addr', `${data.currentAddress}, ${data.currentCity}, ${data.currentState} ${data.currentZip}`, MARGIN, pY + 47, CONTENT_WIDTH);

    // Dynamic offset for remaining sections based on entity type
    let empStartY = pY + 58;

    // Employment & Income
    addSectionHeader('Employment & Income', empStartY);
    const employers = data.employers || [];

    // Fallback for old data format
    if (employers.length === 0 && data.currentEmployer) {
        employers.push({
            employerName: data.currentEmployer,
            position: data.position,
            monthlyIncome: data.monthlyIncome,
            employerAddress: data.employerAddress,
            employerPhone: data.employerPhone,
            supervisorName: data.supervisorName,
            startDate: data.startDate,
            isSelfEmployed: false,
        });
    }

    for (let i = 0; i < Math.min(employers.length, 3); i++) {
        const emp = employers[i];
        const eY = empStartY + 8 + i * 28;
        const label = i === 0 ? 'Current Employer' : `Employer #${i + 1}`;
        const selfLabel = emp.isSelfEmployed ? ' (Self-Employed)' : '';

        addLabel(`${label}${selfLabel}`, MARGIN, eY, CONTENT_WIDTH);

        addLabel(emp.isSelfEmployed ? 'Business Name' : 'Employer', MARGIN, eY + 6, 55);
        addValue(`emp_name_${i}`, emp.employerName, MARGIN, eY + 11, 55);

        addLabel('Position', MARGIN + 58, eY + 6, 40);
        addValue(`emp_pos_${i}`, emp.position, MARGIN + 58, eY + 11, 40);

        addLabel('Income', MARGIN + 102, eY + 6, 30);
        addValue(`emp_inc_${i}`, emp.monthlyIncome ? `$${emp.monthlyIncome}` : '', MARGIN + 102, eY + 11, 30);

        addLabel('Start', MARGIN + 136, eY + 6, 22);
        addValue(`emp_start_${i}`, emp.startDate, MARGIN + 136, eY + 11, 22);

        if (emp.endDate) {
            addLabel('End', MARGIN + 160, eY + 6, 20);
            addValue(`emp_end_${i}`, emp.endDate, MARGIN + 160, eY + 11, 20);
        }
    }

    const empCount = Math.min(employers.length, 3);
    const finStartY = empStartY + 8 + empCount * 28 + 4;

    // Financial Information
    addSectionHeader('Financial Information', finStartY);

    addLabel('Bank Name', MARGIN, 182, 60);
    addValue('fin_bank', data.bankName, MARGIN, 187, 60);

    addLabel('Branch', MARGIN + 65, 182, 50);
    addValue('fin_branch', data.bankBranch, MARGIN + 65, 187, 50);

    addLabel('Account Type', MARGIN + 120, 182, 60);
    addValue('fin_acct', data.accountType, MARGIN + 120, 187, 60);

    addLabel('Additional Income', MARGIN, 196, 80);
    addValue('fin_addincome', data.additionalIncome ? `$${data.additionalIncome}` : '', MARGIN, 201, 80);

    addLabel('Source', MARGIN + 85, 196, 95);
    addValue('fin_source', data.additionalIncomeSource, MARGIN + 85, 201, 95);

    // Rental History
    addSectionHeader('Rental History', 212);
    const history = data.rentalHistory || [];

    for (let i = 0; i < Math.min(history.length, 2); i++) {
        const h = history[i];
        const baseY = 220 + i * 28;

        addLabel(`Address #${i + 1}`, MARGIN, baseY, CONTENT_WIDTH);
        addValue(`rh_addr_${i}`, `${h.address}, ${h.city}, ${h.state} ${h.zip}`, MARGIN, baseY + 5, CONTENT_WIDTH);

        addLabel('Landlord', MARGIN, baseY + 12, 50);
        addValue(`rh_ll_${i}`, h.landlordName, MARGIN, baseY + 17, 50);

        addLabel('Phone', MARGIN + 55, baseY + 12, 35);
        addValue(`rh_llphone_${i}`, h.landlordPhone, MARGIN + 55, baseY + 17, 35);

        addLabel('Rent', MARGIN + 95, baseY + 12, 25);
        addValue(`rh_rent_${i}`, h.rentAmount ? `$${h.rentAmount}` : '', MARGIN + 95, baseY + 17, 25);

        addLabel('Reason for Leaving', MARGIN + 125, baseY + 12, 55);
        addValue(`rh_reason_${i}`, h.reasonForLeaving, MARGIN + 125, baseY + 17, 55);
    }

    schemas.push(currentSchema);
    currentSchema = [];

    // ===== PAGE 2 =====
    // Additional Rental History
    if (history.length > 2) {
        addSectionHeader('Rental History (Continued)', 10);
        const h = history[2];
        addLabel('Address #3', MARGIN, 18, CONTENT_WIDTH);
        addValue('rh_addr_2', `${h.address}, ${h.city}, ${h.state} ${h.zip}`, MARGIN, 23, CONTENT_WIDTH);

        addLabel('Landlord', MARGIN, 30, 50);
        addValue('rh_ll_2', h.landlordName, MARGIN, 35, 50);

        addLabel('Phone', MARGIN + 55, 30, 35);
        addValue('rh_llphone_2', h.landlordPhone, MARGIN + 55, 35, 35);

        addLabel('Rent', MARGIN + 95, 30, 25);
        addValue('rh_rent_2', h.rentAmount ? `$${h.rentAmount}` : '', MARGIN + 95, 35, 25);

        addLabel('Reason', MARGIN + 125, 30, 55);
        addValue('rh_reason_2', h.reasonForLeaving, MARGIN + 125, 35, 55);
    }

    // Occupants
    const occupantsY = history.length > 2 ? 50 : 10;
    addSectionHeader('Additional Occupants', occupantsY);
    const occupants = data.occupants || [];
    for (let i = 0; i < Math.min(occupants.length, 4); i++) {
        const o = occupants[i];
        const y = occupantsY + 8 + i * 10;
        addLabel(`Occupant ${i + 1}`, MARGIN, y, 60);
        addValue(`occ_name_${i}`, o.name, MARGIN, y + 4, 60);
        addLabel('Relationship', MARGIN + 65, y, 50);
        addValue(`occ_rel_${i}`, o.relationship, MARGIN + 65, y + 4, 50);
        addLabel('Age', MARGIN + 120, y, 20);
        addValue(`occ_age_${i}`, o.age, MARGIN + 120, y + 4, 20);
    }
    if (occupants.length === 0) {
        addValue('occ_none', 'None', MARGIN, occupantsY + 12, 40);
    }

    // References
    const refsY = occupantsY + 8 + Math.max(occupants.length, 1) * 10 + 8;
    addSectionHeader('References', refsY);
    const refs = data.references || [];
    for (let i = 0; i < Math.min(refs.length, 3); i++) {
        const r = refs[i];
        const y = refsY + 8 + i * 10;
        addValue(`ref_name_${i}`, r.name, MARGIN, y + 4, 50);
        addLabel('Relationship', MARGIN + 55, y, 35);
        addValue(`ref_rel_${i}`, r.relationship, MARGIN + 55, y + 4, 35);
        addLabel('Phone', MARGIN + 95, y, 40);
        addValue(`ref_phone_${i}`, r.phone, MARGIN + 95, y + 4, 40);
        addLabel('Years Known', MARGIN + 140, y, 40);
        addValue(`ref_years_${i}`, r.yearsKnown, MARGIN + 140, y + 4, 40);
    }

    // Vehicles
    const vehY = refsY + 8 + Math.max(refs.length, 1) * 10 + 8;
    addSectionHeader('Vehicle Information', vehY);
    const vehicles = data.vehicles || [];
    for (let i = 0; i < Math.min(vehicles.length, 2); i++) {
        const v = vehicles[i];
        const y = vehY + 8 + i * 10;
        addValue(`veh_${i}`, `${v.year} ${v.make} ${v.model} - ${v.color} | Plate: ${v.licensePlate} (${v.plateState})`, MARGIN, y + 4, CONTENT_WIDTH);
    }
    if (vehicles.length === 0) {
        addValue('veh_none', 'None', MARGIN, vehY + 12, 40);
    }

    // Pets
    const petY = vehY + 8 + Math.max(vehicles.length, 1) * 10 + 8;
    addSectionHeader('Pet Information', petY);
    const pets = data.pets || [];
    for (let i = 0; i < Math.min(pets.length, 2); i++) {
        const p = pets[i];
        const y = petY + 8 + i * 10;
        addValue(`pet_${i}`, `${p.name} - ${p.type} (${p.breed}), ${p.weight} lbs, ${p.age} years old`, MARGIN, y + 4, CONTENT_WIDTH);
    }
    if (pets.length === 0) {
        addValue('pet_none', 'None', MARGIN, petY + 12, 40);
    }

    // Emergency Contact
    const emY = petY + 8 + Math.max(pets.length, 1) * 10 + 8;
    addSectionHeader('Emergency Contact', emY);
    addLabel('Name', MARGIN, emY + 8, 60);
    addValue('em_name', data.emergencyName, MARGIN, emY + 13, 60);
    addLabel('Relationship', MARGIN + 65, emY + 8, 40);
    addValue('em_rel', data.emergencyRelationship, MARGIN + 65, emY + 13, 40);
    addLabel('Phone', MARGIN + 110, emY + 8, 35);
    addValue('em_phone', data.emergencyPhone, MARGIN + 110, emY + 13, 35);
    addLabel('Address', MARGIN + 150, emY + 8, 30);
    addValue('em_addr', data.emergencyAddress, MARGIN + 150, emY + 13, 30);

    // Authorization
    const authY = emY + 28;
    addSectionHeader('Authorization & Signature', authY);
    addValue('auth_text', 'I hereby authorize the landlord/agent to obtain a consumer credit report which may be used in evaluating this application. I certify that all information provided in this application is true and complete. I understand that providing false or misleading information may result in denial of application or termination of tenancy.', MARGIN, authY + 8, CONTENT_WIDTH, 16, 7);

    addLabel('Background Check Consent', MARGIN, authY + 28, 60);
    addValue('auth_bg', data.agreesToBackgroundCheck ? '☑ Yes' : '☐ No', MARGIN, authY + 33, 30);

    addLabel('Terms & Conditions', MARGIN + 65, authY + 28, 60);
    addValue('auth_terms', data.agreesToTerms ? '☑ Agreed' : '☐ Not Agreed', MARGIN + 65, authY + 33, 40);

    addLabel('Signature', MARGIN, authY + 42, 90);
    addValue('auth_sig', data.signature, MARGIN, authY + 47, 90);

    addLabel('Date', MARGIN + 120, authY + 42, 60);
    addValue('auth_date', data.signatureDate, MARGIN + 120, authY + 47, 60);

    schemas.push(currentSchema);

    return {
        template: {
            basePdf: { width: PAGE_WIDTH, height: PAGE_HEIGHT, padding: [0, 0, 0, 0] },
            schemas,
        },
        inputs,
    };
}

export async function generateApplicationPDF(applicationData) {
    const { template, inputs } = buildTemplate(applicationData);

    const plugins = { text };

    const pdf = await generate({
        template,
        inputs,
        plugins,
    });

    return pdf;
}
