'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

const STEPS = [
    { id: 'property', label: 'Property', icon: '🏠' },
    { id: 'personal', label: 'Personal', icon: '👤' },
    { id: 'rental', label: 'Rental History', icon: '📍' },
    { id: 'employment', label: 'Employment', icon: '💼' },
    { id: 'financial', label: 'Financial', icon: '🏦' },
    { id: 'additional', label: 'Additional', icon: '📋' },
    { id: 'authorize', label: 'Authorize', icon: '✍️' },
];

const emptyRentalHistory = { address: '', city: '', state: '', zip: '', landlordName: '', landlordPhone: '', rentAmount: '', moveInDate: '', moveOutDate: '', reasonForLeaving: '' };
const emptyOccupant = { name: '', relationship: '', age: '' };
const emptyEmployer = { employerName: '', position: '', employerAddress: '', employerPhone: '', supervisorName: '', monthlyIncome: '', startDate: '', endDate: '', isSelfEmployed: false, isCurrent: true };
const emptyReference = { name: '', relationship: '', phone: '', yearsKnown: '' };
const emptyVehicle = { make: '', model: '', year: '', color: '', licensePlate: '', plateState: '' };
const emptyPet = { type: '', breed: '', name: '', weight: '', age: '' };

export default function ApplyPage() {
    const params = useParams();
    const token = params.token;

    const [step, setStep] = useState(0);
    const [linkInfo, setLinkInfo] = useState(null);
    const [linkError, setLinkError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        propertyAddress: '',
        desiredMoveIn: '',
        leaseTerm: '12 months',
        // Entity type
        entityType: 'Individual',
        entityName: '',
        entityEIN: '',
        entityStateOfRegistry: '',
        entityDateOfRegistry: '',
        entityAddress: '',
        entityCity: '',
        entityState: '',
        entityZip: '',
        // Contact / Personal info
        firstName: '',
        lastName: '',
        middleName: '',
        dateOfBirth: '',
        ssn: '',
        driversLicense: '',
        dlState: '',
        phone: '',
        email: '',
        currentAddress: '',
        currentCity: '',
        currentState: '',
        currentZip: '',
        occupants: [],
        rentalHistory: [{ ...emptyRentalHistory }],
        employers: [{ ...emptyEmployer }],
        bankName: '',
        bankBranch: '',
        accountType: 'Checking',
        additionalIncome: '',
        additionalIncomeSource: '',
        references: [{ ...emptyReference }],
        vehicles: [],
        pets: [],
        emergencyName: '',
        emergencyRelationship: '',
        emergencyPhone: '',
        emergencyAddress: '',
        agreesToBackgroundCheck: false,
        agreesToTerms: false,
        signature: '',
        signatureDate: new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        verifyLink();
    }, [token]);

    const verifyLink = async () => {
        try {
            const res = await fetch(`/api/verify-link?token=${token}`);
            const data = await res.json();
            if (res.ok) {
                setLinkInfo(data);
                if (data.propertyAddress) {
                    setFormData(prev => ({ ...prev, propertyAddress: data.propertyAddress }));
                }
                if (data.status === 'submitted') {
                    setLinkError('This application has already been submitted.');
                }
            } else {
                setLinkError(data.error || 'Invalid application link');
            }
        } catch (err) {
            setLinkError('Unable to verify link. Please try again.');
        }
    };

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: null }));
        }
    };

    const updateArrayItem = (arrayName, index, field, value) => {
        setFormData(prev => {
            const updated = [...prev[arrayName]];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, [arrayName]: updated };
        });
    };

    const addArrayItem = (arrayName, template) => {
        setFormData(prev => ({
            ...prev,
            [arrayName]: [...prev[arrayName], { ...template }],
        }));
    };

    const removeArrayItem = (arrayName, index) => {
        setFormData(prev => ({
            ...prev,
            [arrayName]: prev[arrayName].filter((_, i) => i !== index),
        }));
    };

    const validateStep = () => {
        const newErrors = {};

        if (step === 0) {
            if (!formData.desiredMoveIn) newErrors.desiredMoveIn = 'Required';
            if (!formData.leaseTerm) newErrors.leaseTerm = 'Required';
        }
        if (step === 1) {
            if (!formData.entityType) newErrors.entityType = 'Required';
            if (formData.entityType !== 'Individual') {
                if (!formData.entityName) newErrors.entityName = 'Required';
                if (formData.entityType === 'Corporation' || formData.entityType === 'Trust') {
                    if (!formData.entityStateOfRegistry) newErrors.entityStateOfRegistry = 'Required';
                    if (!formData.entityDateOfRegistry) newErrors.entityDateOfRegistry = 'Required';
                }
            }
            if (!formData.firstName) newErrors.firstName = 'Required';
            if (!formData.lastName) newErrors.lastName = 'Required';
            if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Required';
            if (!formData.ssn) newErrors.ssn = 'Required';
            if (!formData.phone) newErrors.phone = 'Required';
            if (!formData.email) newErrors.email = 'Required';
            if (!formData.currentAddress) newErrors.currentAddress = 'Required';
            if (!formData.currentCity) newErrors.currentCity = 'Required';
            if (!formData.currentState) newErrors.currentState = 'Required';
            if (!formData.currentZip) newErrors.currentZip = 'Required';
        }
        if (step === 3) {
            const employers = formData.employers || [];
            if (employers.length === 0 || !employers[0].employerName) newErrors.employerName_0 = 'Required';
            if (employers.length === 0 || !employers[0].monthlyIncome) newErrors.monthlyIncome_0 = 'Required';
        }
        if (step === 5) {
            if (!formData.emergencyName) newErrors.emergencyName = 'Required';
            if (!formData.emergencyRelationship) newErrors.emergencyRelationship = 'Required';
            if (!formData.emergencyPhone) newErrors.emergencyPhone = 'Required';
        }
        if (step === 6) {
            if (!formData.agreesToBackgroundCheck) newErrors.agreesToBackgroundCheck = 'Required';
            if (!formData.agreesToTerms) newErrors.agreesToTerms = 'Required';
            if (!formData.signature) newErrors.signature = 'Required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const nextStep = () => {
        if (validateStep()) {
            setStep(prev => Math.min(prev + 1, STEPS.length - 1));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const prevStep = () => {
        setStep(prev => Math.max(prev - 1, 0));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async () => {
        if (!validateStep()) return;

        setSubmitting(true);
        try {
            const res = await fetch('/api/applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, data: formData }),
            });

            if (res.ok) {
                setSubmitted(true);
            } else {
                const err = await res.json();
                alert(err.error || 'Failed to submit application');
            }
        } catch (err) {
            alert('Failed to submit application. Please try again.');
        }
        setSubmitting(false);
    };

    // Error / loading states
    if (linkError) {
        return (
            <main>
                <div className="page-wrapper page-wrapper--narrow">
                    <div className="card card--glass" style={{ textAlign: 'center', padding: '3rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
                        <h2 style={{ color: 'var(--color-text-bright)', marginBottom: '0.5rem' }}>
                            {linkError === 'This application has already been submitted.' ? 'Already Submitted' : 'Invalid Link'}
                        </h2>
                        <p style={{ color: 'var(--color-text-secondary)' }}>{linkError}</p>
                    </div>
                </div>
            </main>
        );
    }

    if (!linkInfo) {
        return (
            <main>
                <div className="page-wrapper page-wrapper--narrow" style={{ textAlign: 'center', padding: '4rem 0' }}>
                    <div className="spinner" style={{ margin: '0 auto', width: '32px', height: '32px' }}></div>
                    <p style={{ marginTop: '1rem', color: 'var(--color-text-secondary)' }}>Verifying application link...</p>
                </div>
            </main>
        );
    }

    if (submitted) {
        return (
            <main>
                <div className="page-wrapper page-wrapper--narrow">
                    <div className="card card--glass card--glow">
                        <div className="success-state">
                            <div className="success-state__icon">✓</div>
                            <h2 className="success-state__title">Application Submitted!</h2>
                            <p className="success-state__message">
                                Thank you, {formData.firstName}. Your rental application has been submitted successfully.
                                The landlord will review your application and contact you.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    const renderField = (label, field, type = 'text', required = false, placeholder = '') => (
        <div className="form-group">
            <label className={`form-label ${required ? 'form-label--required' : ''}`}>{label}</label>
            <input
                type={type}
                className="form-input"
                value={formData[field] || ''}
                onChange={(e) => updateField(field, e.target.value)}
                placeholder={placeholder}
            />
            {errors[field] && <div className="form-error">{errors[field]}</div>}
        </div>
    );

    return (
        <main>
            <div className="page-wrapper page-wrapper--narrow">
                <div className="section-header" style={{ textAlign: 'center' }}>
                    <h1 className="section-header__title">Rental Application</h1>
                    {linkInfo.propertyAddress && (
                        <p className="section-header__subtitle">
                            Applying for: <strong style={{ color: 'var(--color-primary-light)' }}>{linkInfo.propertyAddress}</strong>
                        </p>
                    )}
                </div>

                {/* Stepper */}
                <div className="stepper">
                    {STEPS.map((s, i) => (
                        <div key={s.id} style={{ display: 'flex', alignItems: 'center' }}>
                            <div className={`stepper__step ${i === step ? 'stepper__step--active' : ''} ${i < step ? 'stepper__step--completed' : ''}`}>
                                <div className="stepper__circle">
                                    {i < step ? '✓' : i + 1}
                                </div>
                                <span className="stepper__label">{s.label}</span>
                            </div>
                            {i < STEPS.length - 1 && (
                                <div className={`stepper__connector ${i < step ? 'stepper__connector--completed' : ''}`}></div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Form Card */}
                <div className="card card--glass card--glow">
                    {/* Step 0: Property Info */}
                    {step === 0 && (
                        <div className="form-section">
                            <div className="form-section__header">
                                <div className="form-section__icon">🏠</div>
                                <div>
                                    <h3 className="form-section__title">Property Information</h3>
                                    <p className="form-section__description">Details about the rental property you're applying for</p>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Property Address</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={formData.propertyAddress}
                                    onChange={(e) => updateField('propertyAddress', e.target.value)}
                                    placeholder="Property address"
                                    readOnly={!!linkInfo.propertyAddress}
                                    style={linkInfo.propertyAddress ? { opacity: 0.7 } : {}}
                                />
                            </div>
                            <div className="form-row form-row--2">
                                {renderField('Desired Move-In Date', 'desiredMoveIn', 'date', true)}
                                <div className="form-group">
                                    <label className="form-label form-label--required">Lease Term</label>
                                    <select
                                        className="form-select"
                                        value={formData.leaseTerm}
                                        onChange={(e) => updateField('leaseTerm', e.target.value)}
                                    >
                                        <option value="Month-to-month">Month-to-month</option>
                                        <option value="6 months">6 months</option>
                                        <option value="12 months">12 months</option>
                                        <option value="18 months">18 months</option>
                                        <option value="24 months">24 months</option>
                                    </select>
                                    {errors.leaseTerm && <div className="form-error">{errors.leaseTerm}</div>}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 1: Personal Info */}
                    {step === 1 && (
                        <div className="form-section">
                            <div className="form-section__header">
                                <div className="form-section__icon">👤</div>
                                <div>
                                    <h3 className="form-section__title">Applicant Information</h3>
                                    <p className="form-section__description">Select applicant type and provide identification details</p>
                                </div>
                            </div>

                            {/* Entity Type Dropdown */}
                            <div className="form-group">
                                <label className="form-label form-label--required">Applicant Type</label>
                                <select
                                    className="form-select"
                                    value={formData.entityType}
                                    onChange={(e) => updateField('entityType', e.target.value)}
                                >
                                    <option value="Individual">Individual</option>
                                    <option value="Corporation">Corporation</option>
                                    <option value="Trust">Trust</option>
                                    <option value="Other">Other</option>
                                </select>
                                {errors.entityType && <div className="form-error">{errors.entityType}</div>}
                            </div>

                            {/* Entity Details — shown for non-Individual types */}
                            {formData.entityType !== 'Individual' && (
                                <div style={{ background: 'var(--color-primary-50)', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid var(--color-primary-100)' }}>
                                    <h4 style={{ color: 'var(--color-accent-light)', fontSize: '0.85rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {formData.entityType} Details
                                    </h4>
                                    {renderField(`Name of ${formData.entityType}`, 'entityName', 'text', true, `Legal name of the ${formData.entityType.toLowerCase()}`)}
                                    <div className="form-row form-row--2">
                                        {renderField('EIN / TIN', 'entityEIN', 'text', false, 'XX-XXXXXXX')}
                                        {(formData.entityType === 'Corporation' || formData.entityType === 'Trust') && (
                                            renderField('State of Registry', 'entityStateOfRegistry', 'text', true, 'e.g. California')
                                        )}
                                    </div>
                                    {(formData.entityType === 'Corporation' || formData.entityType === 'Trust') && (
                                        <div className="form-row form-row--2">
                                            {renderField('Date of Registry', 'entityDateOfRegistry', 'date', true)}
                                            {renderField(`${formData.entityType} Address`, 'entityAddress', 'text', false, 'Registered address')}
                                        </div>
                                    )}
                                    {(formData.entityType === 'Corporation' || formData.entityType === 'Trust') && (
                                        <div className="form-row form-row--3">
                                            {renderField('City', 'entityCity', 'text', false)}
                                            {renderField('State', 'entityState', 'text', false)}
                                            {renderField('ZIP Code', 'entityZip', 'text', false)}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Contact Person Header — adjusted label for entity types */}
                            {formData.entityType !== 'Individual' && (
                                <h4 style={{ color: 'var(--color-primary-light)', fontSize: '0.85rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    Contact Person / Authorized Representative
                                </h4>
                            )}

                            <div className="form-row form-row--3">
                                {renderField('First Name', 'firstName', 'text', true)}
                                {renderField('Middle Name', 'middleName')}
                                {renderField('Last Name', 'lastName', 'text', true)}
                            </div>
                            <div className="form-row form-row--2">
                                {renderField('Date of Birth', 'dateOfBirth', 'date', true)}
                                {renderField('Social Security Number', 'ssn', 'password', true, '***-**-****')}
                            </div>
                            <div className="form-row form-row--3">
                                {renderField("Driver's License #", 'driversLicense')}
                                {renderField('DL State', 'dlState', 'text', false, 'CA')}
                                {renderField('Phone', 'phone', 'tel', true, '(555) 123-4567')}
                            </div>
                            {renderField('Email', 'email', 'email', true, 'you@email.com')}
                            {renderField('Current Address', 'currentAddress', 'text', true)}
                            <div className="form-row form-row--3">
                                {renderField('City', 'currentCity', 'text', true)}
                                {renderField('State', 'currentState', 'text', true, 'CA')}
                                {renderField('ZIP Code', 'currentZip', 'text', true)}
                            </div>

                            {/* Occupants */}
                            <div style={{ marginTop: '1.5rem' }}>
                                <label className="form-label">Additional Occupants</label>
                                {formData.occupants.map((occ, i) => (
                                    <div key={i} className="repeater__item">
                                        <div className="repeater__item-header">
                                            <span className="repeater__item-number">Occupant #{i + 1}</span>
                                            <button className="repeater__remove" onClick={() => removeArrayItem('occupants', i)}>Remove</button>
                                        </div>
                                        <div className="form-row form-row--3">
                                            <div className="form-group">
                                                <label className="form-label">Full Name</label>
                                                <input className="form-input" value={occ.name} onChange={(e) => updateArrayItem('occupants', i, 'name', e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Relationship</label>
                                                <input className="form-input" value={occ.relationship} onChange={(e) => updateArrayItem('occupants', i, 'relationship', e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Age</label>
                                                <input className="form-input" value={occ.age} onChange={(e) => updateArrayItem('occupants', i, 'age', e.target.value)} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <button className="repeater__add" onClick={() => addArrayItem('occupants', emptyOccupant)}>
                                    + Add Occupant
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Rental History */}
                    {step === 2 && (
                        <div className="form-section">
                            <div className="form-section__header">
                                <div className="form-section__icon">📍</div>
                                <div>
                                    <h3 className="form-section__title">Rental History</h3>
                                    <p className="form-section__description">Your previous addresses and landlord information</p>
                                </div>
                            </div>
                            {formData.rentalHistory.map((rh, i) => (
                                <div key={i} className="repeater__item">
                                    <div className="repeater__item-header">
                                        <span className="repeater__item-number">Address #{i + 1}</span>
                                        {formData.rentalHistory.length > 1 && (
                                            <button className="repeater__remove" onClick={() => removeArrayItem('rentalHistory', i)}>Remove</button>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Street Address</label>
                                        <input className="form-input" value={rh.address} onChange={(e) => updateArrayItem('rentalHistory', i, 'address', e.target.value)} />
                                    </div>
                                    <div className="form-row form-row--3">
                                        <div className="form-group">
                                            <label className="form-label">City</label>
                                            <input className="form-input" value={rh.city} onChange={(e) => updateArrayItem('rentalHistory', i, 'city', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">State</label>
                                            <input className="form-input" value={rh.state} onChange={(e) => updateArrayItem('rentalHistory', i, 'state', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">ZIP</label>
                                            <input className="form-input" value={rh.zip} onChange={(e) => updateArrayItem('rentalHistory', i, 'zip', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-row form-row--2">
                                        <div className="form-group">
                                            <label className="form-label">Landlord/Manager Name</label>
                                            <input className="form-input" value={rh.landlordName} onChange={(e) => updateArrayItem('rentalHistory', i, 'landlordName', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Landlord Phone</label>
                                            <input className="form-input" type="tel" value={rh.landlordPhone} onChange={(e) => updateArrayItem('rentalHistory', i, 'landlordPhone', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-row form-row--3">
                                        <div className="form-group">
                                            <label className="form-label">Monthly Rent</label>
                                            <input className="form-input" value={rh.rentAmount} onChange={(e) => updateArrayItem('rentalHistory', i, 'rentAmount', e.target.value)} placeholder="$" />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Move-In Date</label>
                                            <input className="form-input" type="date" value={rh.moveInDate} onChange={(e) => updateArrayItem('rentalHistory', i, 'moveInDate', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Move-Out Date</label>
                                            <input className="form-input" type="date" value={rh.moveOutDate} onChange={(e) => updateArrayItem('rentalHistory', i, 'moveOutDate', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Reason for Leaving</label>
                                        <input className="form-input" value={rh.reasonForLeaving} onChange={(e) => updateArrayItem('rentalHistory', i, 'reasonForLeaving', e.target.value)} />
                                    </div>
                                </div>
                            ))}
                            {formData.rentalHistory.length < 3 && (
                                <button className="repeater__add" onClick={() => addArrayItem('rentalHistory', emptyRentalHistory)}>
                                    + Add Previous Address
                                </button>
                            )}
                        </div>
                    )}

                    {/* Step 3: Employment */}
                    {step === 3 && (
                        <div className="form-section">
                            <div className="form-section__header">
                                <div className="form-section__icon">💼</div>
                                <div>
                                    <h3 className="form-section__title">Employment & Income</h3>
                                    <p className="form-section__description">List your current and previous employers</p>
                                </div>
                            </div>
                            {formData.employers.map((emp, i) => (
                                <div key={i} className="repeater__item">
                                    <div className="repeater__item-header">
                                        <span className="repeater__item-number">
                                            {i === 0 ? 'Current Employer' : `Employer #${i + 1}`}
                                        </span>
                                        {formData.employers.length > 1 && (
                                            <button className="repeater__remove" onClick={() => removeArrayItem('employers', i)}>Remove</button>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label className="form-checkbox">
                                            <input
                                                type="checkbox"
                                                checked={emp.isSelfEmployed}
                                                onChange={(e) => updateArrayItem('employers', i, 'isSelfEmployed', e.target.checked)}
                                            />
                                            <span className="form-checkbox__label">Self-Employed</span>
                                        </label>
                                    </div>
                                    <div className="form-row form-row--2">
                                        <div className="form-group">
                                            <label className={`form-label ${i === 0 ? 'form-label--required' : ''}`}>
                                                {emp.isSelfEmployed ? 'Business Name' : 'Employer Name'}
                                            </label>
                                            <input className="form-input" value={emp.employerName} onChange={(e) => updateArrayItem('employers', i, 'employerName', e.target.value)} placeholder={emp.isSelfEmployed ? 'Your business name' : 'Company name'} />
                                            {errors[`employerName_${i}`] && <div className="form-error">{errors[`employerName_${i}`]}</div>}
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Position / Title</label>
                                            <input className="form-input" value={emp.position} onChange={(e) => updateArrayItem('employers', i, 'position', e.target.value)} placeholder={emp.isSelfEmployed ? 'Owner / Proprietor' : 'Job title'} />
                                        </div>
                                    </div>
                                    <div className="form-row form-row--2">
                                        <div className="form-group">
                                            <label className="form-label">{emp.isSelfEmployed ? 'Business Address' : 'Employer Address'}</label>
                                            <input className="form-input" value={emp.employerAddress} onChange={(e) => updateArrayItem('employers', i, 'employerAddress', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{emp.isSelfEmployed ? 'Business Phone' : 'Employer Phone'}</label>
                                            <input className="form-input" type="tel" value={emp.employerPhone} onChange={(e) => updateArrayItem('employers', i, 'employerPhone', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-row form-row--3">
                                        {!emp.isSelfEmployed && (
                                            <div className="form-group">
                                                <label className="form-label">Supervisor's Name</label>
                                                <input className="form-input" value={emp.supervisorName} onChange={(e) => updateArrayItem('employers', i, 'supervisorName', e.target.value)} />
                                            </div>
                                        )}
                                        <div className="form-group">
                                            <label className={`form-label ${i === 0 ? 'form-label--required' : ''}`}>Monthly Income</label>
                                            <input className="form-input" value={emp.monthlyIncome} onChange={(e) => updateArrayItem('employers', i, 'monthlyIncome', e.target.value)} placeholder="$" />
                                            {errors[`monthlyIncome_${i}`] && <div className="form-error">{errors[`monthlyIncome_${i}`]}</div>}
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Start Date</label>
                                            <input className="form-input" type="date" value={emp.startDate} onChange={(e) => updateArrayItem('employers', i, 'startDate', e.target.value)} />
                                        </div>
                                        {i > 0 && (
                                            <div className="form-group">
                                                <label className="form-label">End Date</label>
                                                <input className="form-input" type="date" value={emp.endDate} onChange={(e) => updateArrayItem('employers', i, 'endDate', e.target.value)} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {formData.employers.length < 4 && (
                                <button className="repeater__add" onClick={() => addArrayItem('employers', { ...emptyEmployer, isCurrent: false })}>
                                    + Add Additional Employer
                                </button>
                            )}
                        </div>
                    )}

                    {/* Step 4: Financial */}
                    {step === 4 && (
                        <div className="form-section">
                            <div className="form-section__header">
                                <div className="form-section__icon">🏦</div>
                                <div>
                                    <h3 className="form-section__title">Financial Information</h3>
                                    <p className="form-section__description">Banking and additional income details</p>
                                </div>
                            </div>
                            <div className="form-row form-row--3">
                                {renderField('Bank Name', 'bankName')}
                                {renderField('Branch', 'bankBranch')}
                                <div className="form-group">
                                    <label className="form-label">Account Type</label>
                                    <select
                                        className="form-select"
                                        value={formData.accountType}
                                        onChange={(e) => updateField('accountType', e.target.value)}
                                    >
                                        <option value="Checking">Checking</option>
                                        <option value="Savings">Savings</option>
                                        <option value="Both">Both</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-row form-row--2">
                                {renderField('Additional Monthly Income', 'additionalIncome', 'text', false, '$')}
                                {renderField('Source of Additional Income', 'additionalIncomeSource')}
                            </div>
                        </div>
                    )}

                    {/* Step 5: Additional (References, Vehicles, Pets, Emergency) */}
                    {step === 5 && (
                        <div className="form-section">
                            <div className="form-section__header">
                                <div className="form-section__icon">📋</div>
                                <div>
                                    <h3 className="form-section__title">Additional Information</h3>
                                    <p className="form-section__description">References, vehicles, pets, and emergency contact</p>
                                </div>
                            </div>

                            {/* References */}
                            <h4 style={{ color: 'var(--color-primary-light)', fontSize: '0.85rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Personal References</h4>
                            {formData.references.map((ref, i) => (
                                <div key={i} className="repeater__item">
                                    <div className="repeater__item-header">
                                        <span className="repeater__item-number">Reference #{i + 1}</span>
                                        {formData.references.length > 1 && (
                                            <button className="repeater__remove" onClick={() => removeArrayItem('references', i)}>Remove</button>
                                        )}
                                    </div>
                                    <div className="form-row form-row--4">
                                        <div className="form-group">
                                            <label className="form-label">Name</label>
                                            <input className="form-input" value={ref.name} onChange={(e) => updateArrayItem('references', i, 'name', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Relationship</label>
                                            <input className="form-input" value={ref.relationship} onChange={(e) => updateArrayItem('references', i, 'relationship', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Phone</label>
                                            <input className="form-input" type="tel" value={ref.phone} onChange={(e) => updateArrayItem('references', i, 'phone', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Years Known</label>
                                            <input className="form-input" value={ref.yearsKnown} onChange={(e) => updateArrayItem('references', i, 'yearsKnown', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {formData.references.length < 3 && (
                                <button className="repeater__add" onClick={() => addArrayItem('references', emptyReference)}>
                                    + Add Reference
                                </button>
                            )}

                            {/* Vehicles */}
                            <h4 style={{ color: 'var(--color-primary-light)', fontSize: '0.85rem', marginBottom: '1rem', marginTop: '2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Vehicles</h4>
                            {formData.vehicles.map((v, i) => (
                                <div key={i} className="repeater__item">
                                    <div className="repeater__item-header">
                                        <span className="repeater__item-number">Vehicle #{i + 1}</span>
                                        <button className="repeater__remove" onClick={() => removeArrayItem('vehicles', i)}>Remove</button>
                                    </div>
                                    <div className="form-row form-row--3">
                                        <div className="form-group">
                                            <label className="form-label">Make</label>
                                            <input className="form-input" value={v.make} onChange={(e) => updateArrayItem('vehicles', i, 'make', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Model</label>
                                            <input className="form-input" value={v.model} onChange={(e) => updateArrayItem('vehicles', i, 'model', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Year</label>
                                            <input className="form-input" value={v.year} onChange={(e) => updateArrayItem('vehicles', i, 'year', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-row form-row--3">
                                        <div className="form-group">
                                            <label className="form-label">Color</label>
                                            <input className="form-input" value={v.color} onChange={(e) => updateArrayItem('vehicles', i, 'color', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">License Plate</label>
                                            <input className="form-input" value={v.licensePlate} onChange={(e) => updateArrayItem('vehicles', i, 'licensePlate', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Plate State</label>
                                            <input className="form-input" value={v.plateState} onChange={(e) => updateArrayItem('vehicles', i, 'plateState', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button className="repeater__add" onClick={() => addArrayItem('vehicles', emptyVehicle)}>
                                + Add Vehicle
                            </button>

                            {/* Pets */}
                            <h4 style={{ color: 'var(--color-primary-light)', fontSize: '0.85rem', marginBottom: '1rem', marginTop: '2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pets</h4>
                            {formData.pets.map((p, i) => (
                                <div key={i} className="repeater__item">
                                    <div className="repeater__item-header">
                                        <span className="repeater__item-number">Pet #{i + 1}</span>
                                        <button className="repeater__remove" onClick={() => removeArrayItem('pets', i)}>Remove</button>
                                    </div>
                                    <div className="form-row form-row--3">
                                        <div className="form-group">
                                            <label className="form-label">Type</label>
                                            <select className="form-select" value={p.type} onChange={(e) => updateArrayItem('pets', i, 'type', e.target.value)}>
                                                <option value="">Select...</option>
                                                <option value="Dog">Dog</option>
                                                <option value="Cat">Cat</option>
                                                <option value="Bird">Bird</option>
                                                <option value="Fish">Fish</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Breed</label>
                                            <input className="form-input" value={p.breed} onChange={(e) => updateArrayItem('pets', i, 'breed', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Name</label>
                                            <input className="form-input" value={p.name} onChange={(e) => updateArrayItem('pets', i, 'name', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="form-row form-row--2">
                                        <div className="form-group">
                                            <label className="form-label">Weight (lbs)</label>
                                            <input className="form-input" value={p.weight} onChange={(e) => updateArrayItem('pets', i, 'weight', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Age (years)</label>
                                            <input className="form-input" value={p.age} onChange={(e) => updateArrayItem('pets', i, 'age', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button className="repeater__add" onClick={() => addArrayItem('pets', emptyPet)}>
                                + Add Pet
                            </button>

                            {/* Emergency Contact */}
                            <h4 style={{ color: 'var(--color-primary-light)', fontSize: '0.85rem', marginBottom: '1rem', marginTop: '2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Emergency Contact</h4>
                            <div className="form-row form-row--2">
                                {renderField('Full Name', 'emergencyName', 'text', true)}
                                {renderField('Relationship', 'emergencyRelationship', 'text', true)}
                            </div>
                            <div className="form-row form-row--2">
                                {renderField('Phone', 'emergencyPhone', 'tel', true)}
                                {renderField('Address', 'emergencyAddress')}
                            </div>
                        </div>
                    )}

                    {/* Step 6: Authorization */}
                    {step === 6 && (
                        <div className="form-section">
                            <div className="form-section__header">
                                <div className="form-section__icon">✍️</div>
                                <div>
                                    <h3 className="form-section__title">Authorization & Signature</h3>
                                    <p className="form-section__description">Review and sign your application</p>
                                </div>
                            </div>

                            <div style={{ background: 'var(--color-bg-surface)', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid var(--color-border)' }}>
                                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: '1.7' }}>
                                    I hereby authorize the landlord/agent to obtain a consumer credit report and/or investigative consumer report
                                    which may be used in evaluating this application. I certify that all information provided in this application
                                    is true and complete to the best of my knowledge. I understand that providing false or misleading information
                                    may result in denial of this application or termination of any resulting tenancy.
                                </p>
                            </div>

                            <div className="form-group">
                                <label className="form-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={formData.agreesToBackgroundCheck}
                                        onChange={(e) => updateField('agreesToBackgroundCheck', e.target.checked)}
                                    />
                                    <span className="form-checkbox__label">
                                        I authorize background and credit checks to be conducted as part of this application process.
                                    </span>
                                </label>
                                {errors.agreesToBackgroundCheck && <div className="form-error" style={{ marginLeft: '2rem' }}>{errors.agreesToBackgroundCheck}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={formData.agreesToTerms}
                                        onChange={(e) => updateField('agreesToTerms', e.target.checked)}
                                    />
                                    <span className="form-checkbox__label">
                                        I certify that all information provided is true and complete. I understand that false information
                                        may disqualify me from tenancy.
                                    </span>
                                </label>
                                {errors.agreesToTerms && <div className="form-error" style={{ marginLeft: '2rem' }}>{errors.agreesToTerms}</div>}
                            </div>

                            <div className="form-row form-row--2">
                                <div className="form-group">
                                    <label className="form-label form-label--required">Electronic Signature (Type Full Name)</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.signature}
                                        onChange={(e) => updateField('signature', e.target.value)}
                                        placeholder="Type your full legal name"
                                        style={{ fontStyle: 'italic' }}
                                    />
                                    {errors.signature && <div className="form-error">{errors.signature}</div>}
                                </div>
                                {renderField('Date', 'signatureDate', 'date', true)}
                            </div>
                        </div>
                    )}

                    {/* Navigation */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)' }}>
                        {step > 0 ? (
                            <button className="btn btn--ghost" onClick={prevStep}>
                                ← Previous
                            </button>
                        ) : <div />}

                        {step < STEPS.length - 1 ? (
                            <button className="btn btn--primary" onClick={nextStep}>
                                Next Step →
                            </button>
                        ) : (
                            <button
                                className="btn btn--accent btn--lg"
                                onClick={handleSubmit}
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <><span className="spinner"></span> Submitting...</>
                                ) : (
                                    '✓ Submit Application'
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
