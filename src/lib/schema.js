import { z } from 'zod';

export const applicantSchema = z.object({
    // Property Information
    propertyAddress: z.string().optional(),
    desiredMoveIn: z.string().min(1, 'Move-in date is required'),
    leaseTerm: z.string().min(1, 'Lease term is required'),

    // Applicant Information
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    middleName: z.string().optional(),
    dateOfBirth: z.string().min(1, 'Date of birth is required'),
    ssn: z.string().min(1, 'SSN is required'),
    driversLicense: z.string().optional(),
    dlState: z.string().optional(),
    phone: z.string().min(1, 'Phone number is required'),
    email: z.string().email('Valid email is required'),
    currentAddress: z.string().min(1, 'Current address is required'),
    currentCity: z.string().min(1, 'City is required'),
    currentState: z.string().min(1, 'State is required'),
    currentZip: z.string().min(1, 'ZIP is required'),

    // Co-Applicants / Occupants
    occupants: z.array(z.object({
        name: z.string(),
        relationship: z.string(),
        age: z.string(),
    })).optional(),

    // Rental History
    rentalHistory: z.array(z.object({
        address: z.string(),
        city: z.string(),
        state: z.string(),
        zip: z.string(),
        landlordName: z.string(),
        landlordPhone: z.string(),
        rentAmount: z.string(),
        moveInDate: z.string(),
        moveOutDate: z.string(),
        reasonForLeaving: z.string(),
    })).optional(),

    // Employment & Income
    currentEmployer: z.string().min(1, 'Employer is required'),
    employerAddress: z.string().optional(),
    employerPhone: z.string().optional(),
    position: z.string().min(1, 'Position is required'),
    supervisorName: z.string().optional(),
    monthlyIncome: z.string().min(1, 'Monthly income is required'),
    startDate: z.string().optional(),
    previousEmployer: z.string().optional(),
    previousPosition: z.string().optional(),
    previousMonthlyIncome: z.string().optional(),

    // Financial Information
    bankName: z.string().optional(),
    bankBranch: z.string().optional(),
    accountType: z.string().optional(),
    additionalIncome: z.string().optional(),
    additionalIncomeSource: z.string().optional(),

    // References
    references: z.array(z.object({
        name: z.string(),
        relationship: z.string(),
        phone: z.string(),
        yearsKnown: z.string(),
    })).optional(),

    // Vehicle Information
    vehicles: z.array(z.object({
        make: z.string(),
        model: z.string(),
        year: z.string(),
        color: z.string(),
        licensePlate: z.string(),
        plateState: z.string(),
    })).optional(),

    // Pet Information
    pets: z.array(z.object({
        type: z.string(),
        breed: z.string(),
        name: z.string(),
        weight: z.string(),
        age: z.string(),
    })).optional(),

    // Emergency Contact
    emergencyName: z.string().min(1, 'Emergency contact name is required'),
    emergencyRelationship: z.string().min(1, 'Relationship is required'),
    emergencyPhone: z.string().min(1, 'Emergency contact phone is required'),
    emergencyAddress: z.string().optional(),

    // Authorization
    agreesToBackgroundCheck: z.boolean().refine(val => val === true, 'You must agree to the background check'),
    agreesToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms'),
    signature: z.string().min(1, 'Signature is required'),
    signatureDate: z.string().min(1, 'Date is required'),
});
