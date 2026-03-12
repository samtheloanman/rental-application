'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function ReviewPage() {
    const params = useParams();
    const { id } = params;

    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchApplication();
    }, [id]);

    const fetchApplication = async () => {
        try {
            const res = await fetch(`/api/applications?id=${id}`);
            if (res.ok) {
                const data = await res.json();
                setApplication(data);
            } else {
                setError('Application not found');
            }
        } catch (err) {
            setError('Failed to load application');
        }
        setLoading(false);
    };

    const downloadPDF = async () => {
        try {
            const res = await fetch(`/api/pdf?id=${id}`);
            if (res.ok) {
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Rental_Application_${application.data.firstName}_${application.data.lastName}.pdf`;
                a.click();
                URL.revokeObjectURL(url);
            }
        } catch (err) {
            console.error('Failed to download PDF:', err);
        }
    };

    if (loading) {
        return (
            <main>
                <div className="page-wrapper page-wrapper--narrow" style={{ textAlign: 'center', padding: '4rem 0' }}>
                    <div className="spinner" style={{ margin: '0 auto', width: '32px', height: '32px' }}></div>
                    <p style={{ marginTop: '1rem', color: 'var(--color-text-secondary)' }}>Loading application...</p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main>
                <div className="page-wrapper page-wrapper--narrow">
                    <div className="card card--glass" style={{ textAlign: 'center', padding: '3rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
                        <h2 style={{ color: 'var(--color-text-bright)' }}>{error}</h2>
                    </div>
                </div>
            </main>
        );
    }

    const d = application.data;

    const DataField = ({ label, value }) => (
        <div className="data-field">
            <div className="data-field__label">{label}</div>
            <div className={`data-field__value ${!value ? 'data-field__value--empty' : ''}`}>
                {value || '—'}
            </div>
        </div>
    );

    const SectionHeader = ({ icon, title }) => (
        <div className="form-section__header" style={{ marginTop: '2rem' }}>
            <div className="form-section__icon">{icon}</div>
            <h3 className="form-section__title">{title}</h3>
        </div>
    );

    return (
        <main>
            <div className="page-wrapper page-wrapper--narrow">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <div className="section-header">
                            <h1 className="section-header__title">
                                {d.firstName} {d.lastName}
                            </h1>
                            <p className="section-header__subtitle">
                                Application submitted {new Date(application.submittedAt).toLocaleDateString('en-US', {
                                    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <a href="/dashboard" className="btn btn--ghost">← Dashboard</a>
                        <button className="btn btn--accent" onClick={downloadPDF}>
                            📄 Download PDF
                        </button>
                    </div>
                </div>

                <div className="card card--glass card--glow">
                    {/* Property Information */}
                    <SectionHeader icon="🏠" title="Property Information" />
                    <div className="data-grid data-grid--3">
                        <DataField label="Property Address" value={d.propertyAddress} />
                        <DataField label="Desired Move-In" value={d.desiredMoveIn} />
                        <DataField label="Lease Term" value={d.leaseTerm} />
                    </div>

                    {/* Applicant Information */}
                    <SectionHeader icon="👤" title="Applicant Information" />
                    <div className="data-grid data-grid--3">
                        <DataField label="Applicant Type" value={d.entityType || 'Individual'} />
                        {d.entityType && d.entityType !== 'Individual' && (
                            <>
                                <DataField label={`${d.entityType} Name`} value={d.entityName} />
                                <DataField label="EIN / TIN" value={d.entityEIN} />
                            </>
                        )}
                    </div>
                    {(d.entityType === 'Corporation' || d.entityType === 'Trust') && (
                        <div className="data-grid data-grid--3" style={{ marginTop: '0.75rem' }}>
                            <DataField label="State of Registry" value={d.entityStateOfRegistry} />
                            <DataField label="Date of Registry" value={d.entityDateOfRegistry} />
                            <DataField label={`${d.entityType} Address`} value={d.entityAddress ? `${d.entityAddress}, ${d.entityCity || ''}, ${d.entityState || ''} ${d.entityZip || ''}` : ''} />
                        </div>
                    )}

                    {d.entityType && d.entityType !== 'Individual' && (
                        <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary-light)', marginTop: '1rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                            Contact Person / Authorized Representative
                        </p>
                    )}
                    <div className="data-grid data-grid--3" style={{ marginTop: '0.75rem' }}>
                        <DataField label="First Name" value={d.firstName} />
                        <DataField label="Middle Name" value={d.middleName} />
                        <DataField label="Last Name" value={d.lastName} />
                    </div>
                    <div className="data-grid data-grid--3" style={{ marginTop: '0.75rem' }}>
                        <DataField label="Date of Birth" value={d.dateOfBirth} />
                        <DataField label="SSN" value={d.ssn ? `***-**-${d.ssn.slice(-4)}` : ''} />
                        <DataField label="Driver's License" value={d.driversLicense ? `${d.driversLicense} (${d.dlState || ''})` : ''} />
                    </div>
                    <div className="data-grid data-grid--3" style={{ marginTop: '0.75rem' }}>
                        <DataField label="Phone" value={d.phone} />
                        <DataField label="Email" value={d.email} />
                        <DataField label="Current Address" value={`${d.currentAddress}, ${d.currentCity}, ${d.currentState} ${d.currentZip}`} />
                    </div>

                    {/* Occupants */}
                    {d.occupants && d.occupants.length > 0 && (
                        <>
                            <SectionHeader icon="👥" title="Additional Occupants" />
                            {d.occupants.map((occ, i) => (
                                <div key={i} className="data-grid data-grid--3" style={{ marginTop: i > 0 ? '0.75rem' : 0 }}>
                                    <DataField label="Name" value={occ.name} />
                                    <DataField label="Relationship" value={occ.relationship} />
                                    <DataField label="Age" value={occ.age} />
                                </div>
                            ))}
                        </>
                    )}

                    {/* Rental History */}
                    <SectionHeader icon="📍" title="Rental History" />
                    {(d.rentalHistory || []).map((rh, i) => (
                        <div key={i} style={{ marginBottom: i < (d.rentalHistory || []).length - 1 ? '1rem' : 0 }}>
                            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary-light)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                Address #{i + 1}
                            </p>
                            <div className="data-grid data-grid--2">
                                <DataField label="Address" value={`${rh.address}, ${rh.city}, ${rh.state} ${rh.zip}`} />
                                <DataField label="Landlord" value={`${rh.landlordName} — ${rh.landlordPhone}`} />
                            </div>
                            <div className="data-grid data-grid--3" style={{ marginTop: '0.75rem' }}>
                                <DataField label="Monthly Rent" value={rh.rentAmount ? `$${rh.rentAmount}` : ''} />
                                <DataField label="Dates" value={`${rh.moveInDate || '?'} — ${rh.moveOutDate || 'Present'}`} />
                                <DataField label="Reason for Leaving" value={rh.reasonForLeaving} />
                            </div>
                        </div>
                    ))}

                    {/* Employment */}
                    <SectionHeader icon="💼" title="Employment & Income" />
                    {(d.employers || []).map((emp, i) => (
                        <div key={i} style={{ marginBottom: i < (d.employers || []).length - 1 ? '1rem' : 0 }}>
                            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                {i === 0 ? 'Current Employer' : `Employer #${i + 1}`}
                                {emp.isSelfEmployed && <span style={{ marginLeft: '0.5rem', color: 'var(--color-accent)', fontWeight: 700 }}>• Self-Employed</span>}
                            </p>
                            <div className="data-grid data-grid--3">
                                <DataField label={emp.isSelfEmployed ? 'Business Name' : 'Employer'} value={emp.employerName} />
                                <DataField label="Position" value={emp.position} />
                                <DataField label="Monthly Income" value={emp.monthlyIncome ? `$${emp.monthlyIncome}` : ''} />
                            </div>
                            <div className="data-grid data-grid--3" style={{ marginTop: '0.75rem' }}>
                                <DataField label={emp.isSelfEmployed ? 'Business Address' : 'Employer Address'} value={emp.employerAddress} />
                                <DataField label={emp.isSelfEmployed ? 'Business Phone' : 'Employer Phone'} value={emp.employerPhone} />
                                {!emp.isSelfEmployed && <DataField label="Supervisor" value={emp.supervisorName} />}
                            </div>
                            <div className="data-grid data-grid--3" style={{ marginTop: '0.75rem' }}>
                                <DataField label="Start Date" value={emp.startDate} />
                                {emp.endDate && <DataField label="End Date" value={emp.endDate} />}
                            </div>
                        </div>
                    ))}
                    {/* Fallback for old data format */}
                    {!d.employers && d.currentEmployer && (
                        <>
                            <div className="data-grid data-grid--3">
                                <DataField label="Current Employer" value={d.currentEmployer} />
                                <DataField label="Position" value={d.position} />
                                <DataField label="Monthly Income" value={d.monthlyIncome ? `$${d.monthlyIncome}` : ''} />
                            </div>
                        </>
                    )}

                    {/* Financial */}
                    <SectionHeader icon="🏦" title="Financial Information" />
                    <div className="data-grid data-grid--3">
                        <DataField label="Bank Name" value={d.bankName} />
                        <DataField label="Branch" value={d.bankBranch} />
                        <DataField label="Account Type" value={d.accountType} />
                    </div>
                    {(d.additionalIncome || d.additionalIncomeSource) && (
                        <div className="data-grid data-grid--2" style={{ marginTop: '0.75rem' }}>
                            <DataField label="Additional Income" value={d.additionalIncome ? `$${d.additionalIncome}` : ''} />
                            <DataField label="Source" value={d.additionalIncomeSource} />
                        </div>
                    )}

                    {/* References */}
                    {d.references && d.references.length > 0 && (
                        <>
                            <SectionHeader icon="📝" title="References" />
                            {d.references.map((ref, i) => (
                                <div key={i} className="data-grid data-grid--4" style={{ marginTop: i > 0 ? '0.75rem' : 0 }}>
                                    <DataField label="Name" value={ref.name} />
                                    <DataField label="Relationship" value={ref.relationship} />
                                    <DataField label="Phone" value={ref.phone} />
                                    <DataField label="Years Known" value={ref.yearsKnown} />
                                </div>
                            ))}
                        </>
                    )}

                    {/* Vehicles */}
                    {d.vehicles && d.vehicles.length > 0 && (
                        <>
                            <SectionHeader icon="🚗" title="Vehicles" />
                            {d.vehicles.map((v, i) => (
                                <div key={i} className="data-grid data-grid--3" style={{ marginTop: i > 0 ? '0.75rem' : 0 }}>
                                    <DataField label="Vehicle" value={`${v.year} ${v.make} ${v.model}`} />
                                    <DataField label="Color" value={v.color} />
                                    <DataField label="License Plate" value={`${v.licensePlate} (${v.plateState})`} />
                                </div>
                            ))}
                        </>
                    )}

                    {/* Pets */}
                    {d.pets && d.pets.length > 0 && (
                        <>
                            <SectionHeader icon="🐾" title="Pets" />
                            {d.pets.map((p, i) => (
                                <div key={i} className="data-grid data-grid--3" style={{ marginTop: i > 0 ? '0.75rem' : 0 }}>
                                    <DataField label="Pet" value={`${p.name} (${p.type})`} />
                                    <DataField label="Breed" value={p.breed} />
                                    <DataField label="Weight / Age" value={`${p.weight} lbs, ${p.age} yrs`} />
                                </div>
                            ))}
                        </>
                    )}

                    {/* Emergency Contact */}
                    <SectionHeader icon="🆘" title="Emergency Contact" />
                    <div className="data-grid data-grid--2">
                        <DataField label="Name" value={d.emergencyName} />
                        <DataField label="Relationship" value={d.emergencyRelationship} />
                    </div>
                    <div className="data-grid data-grid--2" style={{ marginTop: '0.75rem' }}>
                        <DataField label="Phone" value={d.emergencyPhone} />
                        <DataField label="Address" value={d.emergencyAddress} />
                    </div>

                    {/* Authorization */}
                    <SectionHeader icon="✍️" title="Authorization & Signature" />
                    <div className="data-grid data-grid--2">
                        <DataField label="Background Check Consent" value={d.agreesToBackgroundCheck ? '✅ Authorized' : '❌ Not authorized'} />
                        <DataField label="Terms Agreed" value={d.agreesToTerms ? '✅ Agreed' : '❌ Not agreed'} />
                    </div>
                    <div className="data-grid data-grid--2" style={{ marginTop: '0.75rem' }}>
                        <DataField label="Signature" value={d.signature} />
                        <DataField label="Date" value={d.signatureDate} />
                    </div>
                </div>
            </div>
        </main>
    );
}
