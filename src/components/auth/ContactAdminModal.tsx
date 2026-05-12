'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, User, Mail, Phone, GraduationCap, School, Loader2, CheckCircle2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ContactAdminModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ContactAdminModal({ isOpen, onClose }: ContactAdminModalProps) {
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [role, setRole] = useState<'salik' | 'murabbi'>('salik');
    
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        mobile: '',
        university: '',
        degree: '',
        murabbi_name: '', // Only for Salik
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('/api/auth/contact-admin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, role }),
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Failed to send request');
            }

            setSubmitted(true);
            toast.success('Your request has been sent to the administrator.');
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg bg-card border border-border shadow-2xl rounded-3xl overflow-hidden"
                    >
                        <button 
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors z-10"
                        >
                            <X size={20} className="text-muted-foreground" />
                        </button>

                        {!submitted ? (
                            <div className="p-8">
                                <div className="mb-6">
                                    <h2 className="text-2xl font-bold tracking-tight">Request Access</h2>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        Fill in your details and our administrator will contact you.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2 col-span-2">
                                            <Label>I am a...</Label>
                                            <div className="flex gap-2">
                                                <Button
                                                    type="button"
                                                    variant={role === 'salik' ? 'default' : 'outline'}
                                                    className="flex-1 rounded-xl"
                                                    onClick={() => setRole('salik')}
                                                >
                                                    Salik (Student)
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant={role === 'murabbi' ? 'default' : 'outline'}
                                                    className="flex-1 rounded-xl"
                                                    onClick={() => setRole('murabbi')}
                                                >
                                                    Murabbi (Mentor)
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="space-y-2 col-span-2">
                                            <Label htmlFor="full_name">Full Name</Label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                                <Input id="full_name" placeholder="John Doe" className="pl-10" value={formData.full_name} onChange={handleChange} required />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                                <Input id="email" type="email" placeholder="john@example.com" className="pl-10" value={formData.email} onChange={handleChange} required />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="mobile">Mobile Number</Label>
                                            <div className="relative">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                                <Input id="mobile" placeholder="+92 300 1234567" className="pl-10" value={formData.mobile} onChange={handleChange} required />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="university">University</Label>
                                            <div className="relative">
                                                <School className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                                <Input id="university" placeholder="NUST / FAST / UET" className="pl-10" value={formData.university} onChange={handleChange} required />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="degree">Degree</Label>
                                            <div className="relative">
                                                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                                <Input id="degree" placeholder="BSCS / BE ME" className="pl-10" value={formData.degree} onChange={handleChange} required />
                                            </div>
                                        </div>

                                        {role === 'salik' && (
                                            <div className="space-y-2 col-span-2">
                                                <Label htmlFor="murabbi_name">Murabbi (Mentor) Name</Label>
                                                <div className="relative">
                                                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                                    <Input id="murabbi_name" placeholder="Who is your designated Murabbi?" className="pl-10" value={formData.murabbi_name} onChange={handleChange} required />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <Button 
                                        type="submit" 
                                        className="w-full h-12 rounded-xl mt-4 font-bold" 
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Sending Request...
                                            </>
                                        ) : (
                                            <>
                                                <Send className="mr-2 h-4 w-4" />
                                                Submit Request
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </div>
                        ) : (
                            <div className="p-12 text-center flex flex-col items-center justify-center">
                                <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6">
                                    <CheckCircle2 size={40} className="text-emerald-500" />
                                </div>
                                <h2 className="text-2xl font-bold tracking-tight">Request Received</h2>
                                <p className="text-muted-foreground mt-2 max-w-sm">
                                    JazakAllah Khair! Your details have been sent to the administrator. We will review your request and get back to you shortly.
                                </p>
                                <Button 
                                    className="mt-8 rounded-xl px-8" 
                                    onClick={onClose}
                                >
                                    Close
                                </Button>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
